"""
Automatic Workflow Finder
========================

User gives prompt → System automatically finds & returns the perfect workflow

This module provides a simple, unified interface to:
1. Accept user prompts
2. Find matching workflows
3. Return execution plan
4. Execute or generate estimates

Usage:
    finder = WorkflowAutoFinder()
    result = finder.find_and_execute("File my Ohio taxes")
    print(result)  # Complete execution plan
"""

import json
import os
from typing import Dict, Any, List, Optional
from datetime import datetime

from models import Workflow, ExecutionDAG, SubtaskNode, SearchPlan, Subtask
from config import (
    get_claude_service, 
    get_elasticsearch_service, 
    get_embedding_service
)
from sanitizer import PrivacySanitizer
from query_decomposer import RecursiveQueryDecomposer
from recomposer import WorkflowRecomposer
from prompt_security import PromptSecurityValidator
from services.cache_service import get_cache_service


class WorkflowAutoFinder:
    """
    Main class for automatic workflow finding.
    
    Simplified interface: Give prompt → Get execution plan
    """
    
    def __init__(self):
        """Initialize all required services."""
        self.claude_service = get_claude_service()
        self.es_service = get_elasticsearch_service()
        self.embedding_service = get_embedding_service()
        self.sanitizer = PrivacySanitizer()
        self.decomposer = RecursiveQueryDecomposer()
        self.recomposer = WorkflowRecomposer()
        self.cache_service = get_cache_service()
        self.security_validator = PromptSecurityValidator(strict_mode=False)
        
        print("✓ WorkflowAutoFinder initialized")
    
    def find_workflows(
        self,
        user_prompt: str,
        context: Optional[Dict[str, Any]] = None,
        top_k: int = 5,
        return_options: bool = True
    ) -> Dict[str, Any]:
        """
        Find workflows for a user prompt.
        
        Args:
            user_prompt: Natural language prompt from user
            context: Optional context (state, year, etc.)
            top_k: Number of results to return
            return_options: If True, return multiple options; if False, return best match
        
        Returns:
            Dict with workflows and metadata
        
        Example:
            result = finder.find_workflows("File my Ohio taxes")
            # Returns: {
            #   "workflows": [...],
            #   "best_match": {...},
            #   "alternatives": [...],
            #   "confidence": 0.95
            # }
        """
        print(f"\n{'='*70}")
        print(f"FINDING WORKFLOWS FOR: {user_prompt[:60]}...")
        print(f"{'='*70}\n")
        
        # Step 1: Validate input
        print("[1/4] Validating input...")
        is_valid, sanitized_prompt, detections = self.security_validator.validate_input(
            user_prompt,
            field_name="query",
            allow_newlines=False
        )
        
        if detections:
            print(f"  ⚠ Security check: {len(detections)} item(s) flagged")
            for d in detections:
                print(f"    - {d.get('type')}: {d.get('message')}")
        
        # Step 2: Sanitize query (remove PII)
        print("\n[2/4] Sanitizing query (removing PII)...")
        if context:
            sanitized_context, private_data = self.sanitizer.sanitize_query(context)
            print(f"  ✓ Removed {len(private_data)} private fields")
        else:
            sanitized_context = {}
            private_data = {}
        
        sanitized_text = self.sanitizer.remove_pii_from_text(sanitized_prompt)
        print(f"  ✓ Query sanitized")
        print(f"    Public: {sanitized_text}")
        
        # Step 3: Search for workflows
        print("\n[3/4] Searching for workflows...")
        search_plan = self.decomposer.search(
            task_description=sanitized_text,
            top_k=top_k,
            depth=0
        )
        
        print(f"  ✓ Found {len(search_plan.workflows)} workflows")
        print(f"    Plan type: {search_plan.plan_type}")
        print(f"    Score: {search_plan.overall_score:.2f}")
        print(f"    Coverage: {search_plan.coverage}")
        
        # Step 4: Format results
        print("\n[4/4] Formatting results...")
        
        if search_plan.plan_type == "direct":
            best_workflow = search_plan.workflows[0] if search_plan.workflows else None
            alternatives = search_plan.workflows[1:top_k] if len(search_plan.workflows) > 1 else []
        else:
            best_workflow = search_plan.workflows[0] if search_plan.workflows else None
            alternatives = search_plan.workflows[1:top_k] if len(search_plan.workflows) > 1 else []
        
        result = {
            "success": True,
            "user_prompt": user_prompt,
            "sanitized_prompt": sanitized_text,
            "best_match": best_workflow.to_dict() if best_workflow else None,
            "alternatives": [w.to_dict() for w in alternatives] if return_options else [],
            "confidence": search_plan.overall_score,
            "coverage": search_plan.coverage,
            "plan_type": search_plan.plan_type,
            "subtasks": [s.to_dict() for s in search_plan.subtasks] if search_plan.subtasks else [],
            "all_workflows": [w.to_dict() for w in search_plan.workflows],
            "metadata": {
                "search_timestamp": datetime.now().isoformat(),
                "num_results": len(search_plan.workflows),
                "top_k_requested": top_k
            }
        }
        
        print(f"  ✓ Results formatted")
        print(f"\n{'='*70}")
        print("RESULTS READY - User can now select or we auto-execute")
        print(f"{'='*70}\n")
        
        return result
    
    def get_execution_plan(
        self,
        user_prompt: str,
        context: Optional[Dict[str, Any]] = None,
        auto_select_best: bool = True,
        top_k: int = 5
    ) -> Dict[str, Any]:
        """
        Get complete execution plan for a user prompt.
        
        This is the main function - finds workflows and generates execution plan.
        
        Args:
            user_prompt: User's natural language request
            context: Optional context dict
            auto_select_best: If True, auto-select best workflow; if False, return options
            top_k: Number of candidates to evaluate
        
        Returns:
            Execution plan ready to use
        
        Example:
            plan = finder.get_execution_plan("File my Ohio taxes")
            # Returns complete execution plan with steps, costs, etc.
        """
        print(f"\n{'='*70}")
        print(f"AUTO-FINDING WORKFLOW & GENERATING EXECUTION PLAN")
        print(f"{'='*70}\n")
        
        # Step 1: Find workflows
        find_result = self.find_workflows(
            user_prompt=user_prompt,
            context=context,
            top_k=top_k,
            return_options=not auto_select_best
        )
        
        if not find_result["success"] or not find_result["best_match"]:
            return {
                "success": False,
                "error": "No matching workflows found",
                "confidence": 0.0
            }
        
        # Step 2: Generate execution plan
        print("\n[GEN] Building execution plan...")
        best_workflow = Workflow.from_dict(find_result["best_match"])
        
        # Create ExecutionDAG from workflow
        execution_dag = self._workflow_to_dag(best_workflow)
        
        # Step 3: Format execution plan
        execution_plan = execution_dag.to_dict_with_workflows()
        
        result = {
            "success": True,
            "workflow_found": True,
            "workflow_id": best_workflow.workflow_id,
            "workflow_title": best_workflow.title,
            "confidence": find_result["confidence"],
            "coverage": find_result["coverage"],
            "execution_plan": execution_plan,
            "pricing": {
                "download_cost": execution_dag.total_download_cost,
                "execution_cost": execution_dag.total_execution_cost,
                "total_cost": execution_dag.total_cost
            },
            "alternatives": find_result["alternatives"][:3] if find_result["alternatives"] else [],
            "ready_to_execute": True,
            "timestamp": datetime.now().isoformat()
        }
        
        print(f"\n{'='*70}")
        print(f"EXECUTION PLAN READY!")
        print(f"  Workflow: {best_workflow.title}")
        print(f"  Steps: {len(best_workflow.steps)}")
        print(f"  Cost: {execution_dag.total_cost} tokens")
        print(f"  Confidence: {find_result['confidence']:.0%}")
        print(f"{'='*70}\n")
        
        return result
    
    def execute_workflow(
        self,
        user_prompt: str,
        user_data: Optional[Dict[str, Any]] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        End-to-end execution: Find workflow + Execute it.
        
        Args:
            user_prompt: User's request
            user_data: User's private data to fill in (stays local)
            context: Optional context
        
        Returns:
            Execution results
        
        Example:
            result = finder.execute_workflow(
                "File my Ohio taxes",
                user_data={
                    "w2_income": 75000,
                    "state": "Ohio",
                    "filing_status": "married"
                }
            )
        """
        print(f"\n{'='*70}")
        print(f"AUTO-EXECUTING WORKFLOW")
        print(f"{'='*70}\n")
        
        # Get execution plan
        plan_result = self.get_execution_plan(
            user_prompt=user_prompt,
            context=context,
            auto_select_best=True
        )
        
        if not plan_result["success"]:
            return plan_result
        
        # Extract execution plan
        execution_plan = plan_result["execution_plan"]
        workflow = execution_plan["nodes"][0]["workflow"] if execution_plan["nodes"] else None
        
        if not workflow:
            return {"success": False, "error": "No workflow generated"}
        
        # Execute steps
        print("\n[EXEC] Executing workflow steps...")
        execution_results = self._execute_steps(
            workflow_steps=workflow.get("steps", []),
            user_data=user_data or {},
            workflow_title=plan_result.get("workflow_title")
        )
        
        result = {
            "success": True,
            "workflow_id": plan_result["workflow_id"],
            "workflow_title": plan_result["workflow_title"],
            "execution_plan": execution_plan,
            "results": execution_results,
            "cost": plan_result["pricing"]["total_cost"],
            "confidence": plan_result["confidence"],
            "timestamp": datetime.now().isoformat()
        }
        
        print(f"\n{'='*70}")
        print(f"WORKFLOW EXECUTION COMPLETE!")
        print(f"  Steps executed: {len(execution_results)}")
        print(f"  Total cost: {plan_result['pricing']['total_cost']} tokens")
        print(f"{'='*70}\n")
        
        return result
    
    def _workflow_to_dag(self, workflow: Workflow) -> ExecutionDAG:
        """Convert workflow to ExecutionDAG."""
        
        # Create single node for the workflow
        node = SubtaskNode(
            id="subtask_0",
            description=workflow.description,
            workflow=workflow,
            dependencies=[],
            children=[],
            weight=1.0,
            confidence_score=workflow.rating / 5.0 if workflow.rating else 0.8
        )
        
        # Create DAG
        dag = ExecutionDAG(
            nodes={"subtask_0": node},
            root_ids=["subtask_0"],
            execution_order=["subtask_0"],
            total_download_cost=workflow.download_cost,
            total_execution_cost=workflow.execution_cost,
            coverage="1/1",
            overall_confidence=node.confidence_score
        )
        
        return dag
    
    def _execute_steps(
        self,
        workflow_steps: List[Dict[str, Any]],
        user_data: Dict[str, Any],
        workflow_title: str
    ) -> List[Dict[str, Any]]:
        """
        Execute workflow steps.
        
        Simulates execution by following step instructions.
        In real system, would call external services (web_search, calculate, etc.)
        """
        
        results = []
        
        for step in workflow_steps[:5]:  # Execute first 5 steps for demo
            step_num = step.get("step", 0)
            thought = step.get("thought", "")
            action = step.get("action", "")
            
            print(f"\n  Step {step_num}: {thought}")
            print(f"    Action: {action}")
            
            # Execute based on action type
            result = {
                "step": step_num,
                "thought": thought,
                "action": action,
                "status": "completed",
                "timestamp": datetime.now().isoformat()
            }
            
            if action == "web_search":
                # Would do actual web search in production
                query = step.get("query", "")
                result["query"] = query
                result["result"] = f"[Search results for: {query}]"
                print(f"    Search: {query}")
            
            elif action == "calculate":
                # Would do actual calculation
                formula = step.get("formula", "")
                result["formula"] = formula
                result["result"] = "[Calculation result]"
                print(f"    Formula: {formula}")
            
            elif action == "compare":
                # Would do comparison
                result["result"] = "[Comparison result]"
                print(f"    Comparing options...")
            
            else:
                # Generic action
                result["result"] = "[Step executed]"
                print(f"    Executing...")
            
            results.append(result)
        
        return results
    
    def get_workflow_details(self, workflow_id: str) -> Optional[Dict[str, Any]]:
        """Get detailed info about a workflow."""
        if not self.es_service:
            return None
        
        try:
            workflow_dict = self.es_service.get_by_id(workflow_id)
            if workflow_dict:
                workflow = Workflow.from_dict(workflow_dict)
                return workflow.to_dict()
        except Exception as e:
            print(f"Error getting workflow details: {e}")
        
        return None
    
    def list_workflows(self, task_type: Optional[str] = None) -> List[Dict[str, Any]]:
        """List all available workflows, optionally filtered by type."""
        if not self.es_service:
            return []
        
        try:
            workflows = self.es_service.get_all(size=100)
            
            if task_type:
                workflows = [w for w in workflows if w.get("task_type") == task_type]
            
            return [Workflow.from_dict(w).to_dict() for w in workflows]
        except Exception as e:
            print(f"Error listing workflows: {e}")
        
        return []


# ===== SIMPLE CLI INTERFACE =====

def main():
    """Simple command-line interface for testing."""
    
    print("\n" + "="*70)
    print("WORKFLOW AUTO-FINDER - INTERACTIVE CLI")
    print("="*70)
    
    finder = WorkflowAutoFinder()
    
    while True:
        print("\n" + "-"*70)
        print("Options:")
        print("  1. Find workflows for a prompt")
        print("  2. Get execution plan for a prompt")
        print("  3. Execute workflow automatically")
        print("  4. List available workflows")
        print("  5. Get workflow details")
        print("  6. Exit")
        print("-"*70)
        
        choice = input("\nSelect option (1-6): ").strip()
        
        if choice == "1":
            prompt = input("\nEnter your prompt: ").strip()
            if prompt:
                result = finder.find_workflows(prompt)
                print("\nResult:")
                print(json.dumps(result, indent=2)[:500])  # First 500 chars
        
        elif choice == "2":
            prompt = input("\nEnter your prompt: ").strip()
            if prompt:
                result = finder.get_execution_plan(prompt)
                print("\nExecution Plan Ready!")
                print(f"  Workflow: {result.get('workflow_title')}")
                print(f"  Cost: {result.get('pricing', {}).get('total_cost')} tokens")
                print(f"  Confidence: {result.get('confidence'):.0%}")
        
        elif choice == "3":
            prompt = input("\nEnter your prompt: ").strip()
            if prompt:
                result = finder.execute_workflow(prompt)
                print("\nExecution Result:")
                print(f"  Success: {result.get('success')}")
                print(f"  Steps executed: {len(result.get('results', []))}")
                print(f"  Cost: {result.get('cost')} tokens")
        
        elif choice == "4":
            task_type = input("\nFilter by task_type (or press Enter for all): ").strip()
            workflows = finder.list_workflows(task_type or None)
            print(f"\nFound {len(workflows)} workflows:")
            for w in workflows[:5]:
                print(f"  - {w.get('workflow_id')}: {w.get('title')}")
            if len(workflows) > 5:
                print(f"  ... and {len(workflows)-5} more")
        
        elif choice == "5":
            wf_id = input("\nEnter workflow ID: ").strip()
            if wf_id:
                details = finder.get_workflow_details(wf_id)
                if details:
                    print(f"\nWorkflow: {details.get('title')}")
                    print(f"  Type: {details.get('task_type')}")
                    print(f"  Steps: {len(details.get('steps', []))}")
                    print(f"  Rating: {details.get('rating')}")
        
        elif choice == "6":
            print("\nExiting...")
            break
        
        else:
            print("Invalid option")


if __name__ == "__main__":
    main()
