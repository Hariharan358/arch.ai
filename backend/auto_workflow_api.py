"""
Auto-Workflow API Endpoints
============================

Simple REST API for the workflow auto-finder.
User gives prompt → System returns workflow + execution plan

Endpoints:
  POST /api/v2/auto/find         - Find workflows for a prompt
  POST /api/v2/auto/execute      - Find + Get execution plan
  POST /api/v2/auto/run          - Find + Execute workflow
  GET  /api/v2/auto/workflows    - List all workflows
  GET  /api/v2/auto/workflows/:id - Get workflow details
"""

from flask import Blueprint, request, jsonify
from datetime import datetime
import traceback

from workflow_auto_finder import WorkflowAutoFinder
from prompt_security import PromptSecurityValidator, sanitize_for_json_output


# Create blueprint
auto_workflow_bp = Blueprint('auto_workflow', __name__, url_prefix='/api/v2/auto')

# Initialize finder
finder = WorkflowAutoFinder()
security_validator = PromptSecurityValidator(strict_mode=False)


# ═══════════════════════════════════════════════════════════════════════════════
# ENDPOINT 1: Find Workflows
# ═══════════════════════════════════════════════════════════════════════════════

@auto_workflow_bp.route('/find', methods=['POST'])
def find_workflows():
    """
    Find workflows for a user prompt.
    
    Request:
    {
      "prompt": "File my Ohio taxes",
      "context": {"state": "ohio", "year": 2024},
      "top_k": 5
    }
    
    Response:
    {
      "success": true,
      "best_match": {...workflow...},
      "alternatives": [{...}, {...}],
      "confidence": 0.95,
      "coverage": "2/2"
    }
    """
    try:
        data = request.json or {}
        prompt = data.get("prompt", "")
        context = data.get("context", {})
        top_k = data.get("top_k", 5)
        
        if not prompt:
            return jsonify({"error": "Missing 'prompt' field"}), 400
        
        # Validate input
        is_valid, sanitized_prompt, detections = security_validator.validate_input(
            prompt,
            field_name="query"
        )
        
        if detections:
            print(f"[SECURITY] {len(detections)} detection(s) in find request")
        
        # Find workflows
        result = finder.find_workflows(
            user_prompt=prompt,
            context=context,
            top_k=top_k,
            return_options=True
        )
        
        result = sanitize_for_json_output(result)
        return jsonify(result)
    
    except Exception as e:
        print(f"ERROR in /api/v2/auto/find: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════════════
# ENDPOINT 2: Get Execution Plan
# ═══════════════════════════════════════════════════════════════════════════════

@auto_workflow_bp.route('/execute', methods=['POST'])
def get_execution_plan():
    """
    Find workflow and generate execution plan.
    
    Request:
    {
      "prompt": "File my Ohio taxes",
      "context": {"state": "ohio"},
      "auto_select_best": true
    }
    
    Response:
    {
      "success": true,
      "workflow_id": "ohio_w2_itemized_2024",
      "workflow_title": "Ohio 2024 IT-1040",
      "execution_plan": {
        "nodes": [...],
        "execution_order": [...],
        "pricing": {...}
      },
      "pricing": {
        "download_cost": 200,
        "execution_cost": 800,
        "total_cost": 1000
      },
      "confidence": 0.95,
      "ready_to_execute": true
    }
    """
    try:
        data = request.json or {}
        prompt = data.get("prompt", "")
        context = data.get("context", {})
        auto_select = data.get("auto_select_best", True)
        
        if not prompt:
            return jsonify({"error": "Missing 'prompt' field"}), 400
        
        # Get execution plan
        result = finder.get_execution_plan(
            user_prompt=prompt,
            context=context,
            auto_select_best=auto_select
        )
        
        result = sanitize_for_json_output(result)
        return jsonify(result)
    
    except Exception as e:
        print(f"ERROR in /api/v2/auto/execute: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════════════
# ENDPOINT 3: Auto-Run (Find + Execute)
# ═══════════════════════════════════════════════════════════════════════════════

@auto_workflow_bp.route('/run', methods=['POST'])
def auto_run_workflow():
    """
    Complete end-to-end: Find workflow + Execute it.
    
    Request:
    {
      "prompt": "File my Ohio taxes",
      "user_data": {
        "w2_income": 75000,
        "state": "Ohio",
        "filing_status": "married"
      },
      "context": {"state": "ohio"}
    }
    
    Response:
    {
      "success": true,
      "workflow_id": "ohio_w2_itemized_2024",
      "workflow_title": "Ohio 2024 IT-1040",
      "execution_plan": {...},
      "results": [
        {"step": 1, "thought": "...", "status": "completed"},
        ...
      ],
      "cost": 1000,
      "confidence": 0.95
    }
    """
    try:
        data = request.json or {}
        prompt = data.get("prompt", "")
        user_data = data.get("user_data", {})
        context = data.get("context", {})
        
        if not prompt:
            return jsonify({"error": "Missing 'prompt' field"}), 400
        
        # Execute workflow
        result = finder.execute_workflow(
            user_prompt=prompt,
            user_data=user_data,
            context=context
        )
        
        result = sanitize_for_json_output(result)
        return jsonify(result)
    
    except Exception as e:
        print(f"ERROR in /api/v2/auto/run: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════════════
# ENDPOINT 4: List Workflows
# ═══════════════════════════════════════════════════════════════════════════════

@auto_workflow_bp.route('/workflows', methods=['GET'])
def list_all_workflows():
    """
    List all available workflows.
    
    Query params:
      ?task_type=tax_filing    - Filter by type
      ?state=ohio              - Filter by state
    
    Response:
    {
      "success": true,
      "workflows": [{...}, {...}],
      "count": 42
    }
    """
    try:
        task_type = request.args.get("task_type")
        
        workflows = finder.list_workflows(task_type=task_type)
        
        result = {
            "success": True,
            "workflows": workflows,
            "count": len(workflows)
        }
        
        result = sanitize_for_json_output(result)
        return jsonify(result)
    
    except Exception as e:
        print(f"ERROR in /api/v2/auto/workflows: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════════════
# ENDPOINT 5: Get Workflow Details
# ═══════════════════════════════════════════════════════════════════════════════

@auto_workflow_bp.route('/workflows/<workflow_id>', methods=['GET'])
def get_workflow_details(workflow_id):
    """
    Get detailed information about a specific workflow.
    
    Response:
    {
      "success": true,
      "workflow": {
        "workflow_id": "ohio_w2_itemized_2024",
        "title": "Ohio 2024 IT-1040",
        "steps": [...],
        "edge_cases": [...],
        "domain_knowledge": [...]
      }
    }
    """
    try:
        workflow = finder.get_workflow_details(workflow_id)
        
        if not workflow:
            return jsonify({"error": f"Workflow '{workflow_id}' not found"}), 404
        
        result = {
            "success": True,
            "workflow": workflow
        }
        
        result = sanitize_for_json_output(result)
        return jsonify(result)
    
    except Exception as e:
        print(f"ERROR in /api/v2/auto/workflows/:id: {e}")
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════════════
# ENDPOINT 6: Health Check
# ═══════════════════════════════════════════════════════════════════════════════

@auto_workflow_bp.route('/health', methods=['GET'])
def health_check():
    """
    Health check for auto-workflow service.
    
    Response:
    {
      "status": "healthy",
      "service": "auto-workflow-api",
      "timestamp": "2024-01-15T10:30:00Z"
    }
    """
    return jsonify({
        "status": "healthy",
        "service": "auto-workflow-api",
        "timestamp": datetime.now().isoformat()
    })


# ═══════════════════════════════════════════════════════════════════════════════
# Error Handlers
# ═══════════════════════════════════════════════════════════════════════════════

@auto_workflow_bp.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404


@auto_workflow_bp.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500


# ═══════════════════════════════════════════════════════════════════════════════
# Example Usage (for testing)
# ═══════════════════════════════════════════════════════════════════════════════

"""
QUICK TEST EXAMPLES
===================

1. Find Workflows:
   curl -X POST http://localhost:5001/api/v2/auto/find \
     -H "Content-Type: application/json" \
     -d '{"prompt": "File my Ohio taxes", "top_k": 5}'

2. Get Execution Plan:
   curl -X POST http://localhost:5001/api/v2/auto/execute \
     -H "Content-Type: application/json" \
     -d '{"prompt": "File my Ohio taxes"}'

3. Auto-Run (Find + Execute):
   curl -X POST http://localhost:5001/api/v2/auto/run \
     -H "Content-Type: application/json" \
     -d '{
       "prompt": "File my Ohio taxes",
       "user_data": {"w2_income": 75000},
       "context": {"state": "ohio"}
     }'

4. List Workflows:
   curl http://localhost:5001/api/v2/auto/workflows

5. Get Workflow Details:
   curl http://localhost:5001/api/v2/auto/workflows/ohio_w2_itemized_2024

6. Health Check:
   curl http://localhost:5001/api/v2/auto/health
"""
