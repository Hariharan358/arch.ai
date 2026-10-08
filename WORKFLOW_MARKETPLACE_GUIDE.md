# Workflow Marketplace: Upload, Fetch & Generate Guide

## Overview

This guide explains how workflows are uploaded to the marketplace, fetched when needed, and used to generate execution plans for solving complex tasks.

---

## Part 1: Workflow Upload & Indexing

### 1.1 Workflow Structure (JSON Format)

Workflows are stored in `backend/workflows.json` with this structure:

```json
{
  "workflows": [
    {
      "workflow_id": "ohio_w2_itemized_2024",
      "title": "Ohio 2024 IT-1040 (W2, Itemized, Married)",
      "task_type": "tax_filing",
      "state": "ohio",
      "year": 2024,
      "description": "Complete Ohio state income tax filing...",
      
      "token_cost": 200,           // Download cost (one-time)
      "execution_tokens": 800,     // Execution cost (per run)
      "rating": 4.8,               // Quality metric (0-5)
      "usage_count": 47,           // Popularity metric
      
      "tags": ["tax", "ohio", "w2", "itemized", "married"],
      "requirements": [
        "W2 forms",
        "itemized deduction records",
        "local tax jurisdiction"
      ],
      
      "steps": [
        {
          "step": 1,
          "thought": "Critical insight about this step",
          "action": "web_search | calculate | compare | check_credits",
          "query": "Search query or formula",
          "edge_case": "Important edge case to handle",
          "validation": "How to validate the result"
        }
        // ... more steps
      ],
      
      "edge_cases": [
        {
          "scenario": "Multiple jurisdictions",
          "solution": "How to handle this edge case"
        }
      ],
      
      "domain_knowledge": [
        {
          "concept": "Ohio SALT cap",
          "explanation": "Ohio doesn't have the $10k SALT cap that federal has"
        }
      ],
      
      "examples": [
        {
          "input": "W2 data for single Ohio resident",
          "output": "Calculated Ohio tax liability",
          "notes": "This example shows a standard case"
        }
      ]
    }
  ]
}
```

### 1.2 Uploading Workflows to Elasticsearch

**Process:**
1. Workflows are loaded from `workflows.json`
2. Each workflow is converted to text representation
3. Text is embedded using JINA embeddings API
4. Document is indexed in Elasticsearch with dense vector

**Code Flow:**
```python
# backend/query_decomposer.py - load_and_index_workflows()

1. Load workflows from JSON
   workflows = load_workflows_from_json("workflows.json")

2. Create text representation for each workflow
   full_text = workflow_to_text(workflow)
   # Output: "Title: ... | Task: ... | Description: ... | Steps: ..."

3. Generate embeddings via JINA API
   embedding = embedding_service.embed(full_text, task="retrieval.passage")
   # Returns: [1024-dimensional vector]

4. Index in Elasticsearch
   doc = prepare_for_indexing(workflow, full_text, embedding)
   es_client.index_bulk([doc])

5. Also index individual steps as nodes (for tree-aware search)
   nodes = extract_nodes_from_workflow(workflow)
   for node in nodes:
       node_embedding = embedding_service.embed(node.text)
       es_client.index_node(node)
```

### 1.3 API Endpoint: Upload Workflow

**Endpoint**: `POST /api/workflows` (can be extended)

```python
@app.route("/api/workflows", methods=["POST"])
def upload_workflow():
    """Upload a new workflow to marketplace."""
    data = request.json or {}
    
    # Validate workflow structure
    required = ["workflow_id", "title", "task_type", "description"]
    for field in required:
        if field not in data:
            return {"error": f"Missing {field}"}, 400
    
    # Create Workflow object
    workflow = Workflow.from_dict(data)
    
    # Validate
    errors = validate_workflow_consistency(workflow)
    if errors:
        return {"error": "Validation failed", "details": errors}, 400
    
    # Generate embeddings and index
    full_text = workflow_to_text(workflow)
    embedding = embedder.embed([full_text])[0]
    
    doc = prepare_for_indexing(workflow, full_text, embedding)
    elastic_client.es.index(index="workflows", id=workflow.workflow_id, document=doc)
    
    # Index steps as nodes
    nodes = extract_nodes_from_workflow(workflow)
    for node in nodes:
        node_embedding = embedder.embed([node.text])[0]
        node.embedding = node_embedding
        elastic_client.index_node(node.node_id, node.to_es_document())
    
    return {
        "success": True,
        "workflow_id": workflow.workflow_id,
        "message": "Workflow uploaded and indexed successfully"
    }, 201
```

### 1.4 Current Data Storage

**Location**: `backend/workflows.json`

**Indexing**: Elasticsearch (cloud-hosted)
- Index name: `workflows`
- Type: Dense vector with kNN search
- Dimensions: 1024 (JINA embeddings)

**Initialization**:
```bash
# Setup on first run
python backend/setup_elastic.py

# Or manually in code
decomposer = RecursiveQueryDecomposer()
decomposer.load_and_index_workflows("workflows.json")
```

---

## Part 2: Workflow Fetching & Search

### 2.1 Multi-Phase Search Process

**Phase 1: Estimate & Search** (no purchase needed)
```
User Query → Sanitize → Decompose → Search → Cache Solutions → Return Estimates
```

**Phase 2: Purchase & Execute** (after user selects)
```
Select Solution → Retrieve Cache → Get Full Workflows → Generate Plan → Return Details
```

### 2.2 Phase 1: Estimate & Search

**API Endpoint**: `POST /api/estimate`

**Request**:
```json
{
  "query": "File my Ohio taxes with W2 income and itemized deductions",
  "context": {
    "state": "Ohio",
    "year": 2024,
    "filing_status": "married"
  },
  "top_k": 5
}
```

**Response**:
```json
{
  "session_id": "sess_abc123",
  "solutions": [
    {
      "solution_id": "sol_1",
      "title": "Ohio 2024 IT-1040 - Married Filing Jointly",
      "confidence_score": 0.95,
      "coverage": "2/2 subtasks matched",
      "pricing": {
        "download_cost": 200,
        "execution_cost": 800,
        "total_cost": 1000
      }
    },
    // ... more solutions
  ]
}
```

**Code Flow**:

```python
@app.route("/api/estimate", methods=["POST"])
def estimate_price_and_search():
    """Phase 1: Search and estimate pricing"""
    
    # 1. SANITIZE QUERY
    print("[1/5] Sanitizing query...")
    raw_query = data["query"]
    raw_context = data.get("context", {})
    
    if raw_context:
        sanitized_context, private_data = sanitizer.sanitize_query(raw_context)
    
    sanitized_query_text = sanitizer.remove_pii_from_text(raw_query)
    
    # 2. SEARCH FOR WORKFLOWS (Recursive Algorithm)
    print("[2/4] Searching for workflows...")
    search_plan = decomposer.search(
        task_description=sanitized_query_text,
        top_k=top_k,
        depth=0
    )
    # Returns: SearchPlan with workflows and subtasks
    
    # 3. RECOMPOSE INTO MULTIPLE DAGS
    print("[3/4] Recomposing into execution plans...")
    solution_candidates = recomposer.generate_solutions(
        search_plan=search_plan,
        num_solutions=3,
        constraints=sanitized_context
    )
    # Returns: List of ExecutionDAG objects
    
    # 4. CACHE SOLUTIONS
    print("[4/4] Caching solutions...")
    session_id = generate_session_id()
    cache_service.cache_solutions(session_id, solution_candidates)
    
    # 5. RETURN SUMMARIES (no full details yet)
    solutions_summary = []
    for i, dag in enumerate(solution_candidates):
        solutions_summary.append({
            "solution_id": f"sol_{i}",
            "title": dag.nodes[0].workflow.title,
            "confidence": dag.overall_confidence,
            "coverage": dag.coverage,
            "pricing": {
                "download_cost": dag.total_download_cost,
                "execution_cost": dag.total_execution_cost,
                "total_cost": dag.total_cost
            }
        })
    
    return {
        "session_id": session_id,
        "solutions": solutions_summary
    }
```

### 2.3 Hybrid Search Details

**How Elasticsearch Fetches**:

```python
# backend/elastic_client.py - hybrid_search()

def hybrid_search(query_text, filters, top_k=10):
    """
    Combines two search methods:
    1. kNN (semantic): Dense vector similarity using JINA embeddings
    2. BM25 (keyword): Full-text search on title, description, tags
    """
    
    # Step 1: Generate query embedding
    query_embedding = embedder.embed_query(query_text)
    # Output: [1024-dimensional vector matching workflow embeddings]
    
    # Step 2: Build kNN search clause
    knn_clause = {
        "field": "embedding",
        "query_vector": query_embedding,
        "k": top_k,
        "num_candidates": top_k * 5,  # Search broader, then rerank
        "boost": 0.7
    }
    
    # Step 3: Build BM25 text search clause
    bm25_query = {
        "multi_match": {
            "query": query_text,
            "fields": [
                "title^3",           # Title weighted 3x
                "description^2",     # Description weighted 2x
                "tags^2",           # Tags weighted 2x
                "domain_knowledge"  # Supporting knowledge
            ]
        }
    }
    
    # Step 4: Execute hybrid search
    results = es.search(
        index="workflows",
        body={
            "size": top_k,
            "knn": knn_clause,
            "query": bm25_query,
            "_source": {"excludes": ["embedding"]}  # Don't return raw vectors
        }
    )
    
    # Step 5: Rank results by combined score
    ranked = sorted(results["hits"]["hits"], 
                   key=lambda x: x["_score"], 
                   reverse=True)
    
    return [Workflow.from_es_hit(hit) for hit in ranked[:top_k]]
```

### 2.4 Recursive Decomposition

**How Workflows Are Matched to Subtasks**:

```python
# backend/query_decomposer.py - search()

def search(task_description, top_k=10, depth=0):
    """
    Recursive algorithm to find best matching workflows
    """
    
    # STEP 1: Broad search on original task
    candidates = _broad_search(task_description, top_k=10)
    # Candidates: List of SearchResult with workflows and scores
    
    # STEP 2: Score the best candidate
    best_score = score_plan_quality(task_description, candidates[0].workflow)
    
    # STEP 3: If score good enough, return single workflow
    if best_score >= THRESHOLD_GOOD:
        return SearchPlan(
            plan_type="direct",
            workflows=[c.workflow for c in candidates[:top_k]],
            overall_score=best_score
        )
    
    # STEP 4: Score not good, decompose into subtasks
    subtasks = claude_service.decompose_task(
        task_description,
        min_subtasks=2,
        max_subtasks=8
    )
    # Claude returns: [{"text": "subtask 1", "weight": 0.9, ...}, ...]
    
    # STEP 5-7: Search each subtask and compose solutions
    best_workflows = []
    for subtask in subtasks:
        subtask_candidates = _broad_search(subtask.text, top_k=3)
        best_workflows.append(subtask_candidates[0].workflow)
    
    # STEP 8: Score composite solution
    composite_score = _score_composite(subtasks, best_workflows)
    
    # STEP 9: If still not good and depth < max, recursive split
    if composite_score < THRESHOLD_GOOD and depth < MAX_DEPTH:
        return _recursive_split(task_description, subtasks, depth+1)
    
    # STEP 10: Return best solution found
    return SearchPlan(
        plan_type="composite",
        workflows=best_workflows,
        overall_score=composite_score,
        subtasks=subtasks
    )
```

---

## Part 3: Execution Plan Generation

### 3.1 Phase 2: Purchase & Get Execution Plan

**API Endpoint**: `POST /api/buy`

**Request**:
```json
{
  "session_id": "sess_abc123",
  "solution_id": "sol_1"
}
```

**Response**:
```json
{
  "success": true,
  "session_id": "sess_abc123",
  "solution_id": "sol_1",
  "execution_plan": {
    "nodes": [
      {
        "id": "subtask_0",
        "description": "File Ohio taxes",
        "workflow": {
          "workflow_id": "ohio_w2_itemized_2024",
          "title": "Ohio 2024 IT-1040 (W2, Itemized, Married)",
          "steps": [
            {
              "step": 1,
              "thought": "Ohio requires local tax jurisdiction code...",
              "action": "web_search",
              "query": "Ohio local tax jurisdiction code for {user_city}"
            },
            // ... all workflow steps
          ],
          "edge_cases": [...],
          "domain_knowledge": [...]
        },
        "dependencies": [],
        "children": [],
        "weight": 1.0,
        "confidence_score": 0.95
      }
    ],
    "execution_order": ["subtask_0", "subtask_1"],
    "root_ids": ["subtask_0"],
    "pricing": {
      "total_download_cost": 200,
      "total_execution_cost": 800,
      "total_cost_tokens": 1000
    },
    "metadata": {
      "coverage": "2/2 subtasks matched",
      "overall_confidence": 0.95,
      "num_nodes": 2,
      "num_unique_workflows": 2
    }
  },
  "receipt": {
    "user_id": "user_123",
    "session_id": "sess_abc123",
    "total_cost": 1000,
    "charged_credits": 1000,
    "remaining_credits": 9000,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

### 3.2 Execution Plan Generation Code

```python
@app.route("/api/buy", methods=["POST"])
def buy_solution():
    """Phase 2: Purchase solution and get full execution plan"""
    
    data = request.get_json()
    session_id = data.get("session_id")
    solution_id = data.get("solution_id")
    user_id = data.get("user_id", "default_user")
    
    # 1. RETRIEVE CACHED SOLUTION
    dag = cache_service.get_solution(session_id, solution_id)
    if not dag:
        return {"error": "Solution not found or expired"}, 404
    
    # 2. EXTRACT FULL WORKFLOW DETAILS
    # The dag was cached with full workflow objects
    # Now we serialize it with all details
    execution_plan = dag.to_dict_with_workflows()
    
    # 3. PROCESS PAYMENT
    total_cost = dag.total_cost
    receipt = commerce_engine.charge_user(user_id, total_cost)
    
    if not receipt["success"]:
        return {"error": "Payment failed", "details": receipt}, 402
    
    # 4. LOG PURCHASE
    audit_log.log_purchase(
        user_id=user_id,
        session_id=session_id,
        solution_id=solution_id,
        workflows=[node.workflow_id for node in dag.nodes.values()],
        cost=total_cost,
        timestamp=datetime.now()
    )
    
    # 5. RETURN EXECUTION PLAN WITH DETAILS
    return {
        "success": True,
        "session_id": session_id,
        "solution_id": solution_id,
        "execution_plan": execution_plan,
        "receipt": receipt
    }
```

### 3.3 ExecutionDAG Structure

```python
# backend/models.py - ExecutionDAG

@dataclass
class ExecutionDAG:
    """
    A complete solution (DAG of subtasks with workflows).
    
    Example: Tax filing task generates DAG with:
    - Node 1: Federal tax return (uses federal_1040 workflow)
    - Node 2: State tax return (uses ohio_it1040 workflow)
    - Dependency: Node 2 depends on Node 1 (needs federal AGI)
    - Pricing: Federal workflow $200 + Ohio $200 = $400 (download)
              Each execution costs tokens
    """
    
    nodes: Dict[str, SubtaskNode]           # Subtask -> Workflow mapping
    root_ids: List[str]                     # Starting nodes (no dependencies)
    execution_order: List[str]              # Topological sort for execution
    total_download_cost: int                # Sum of unique workflow costs
    total_execution_cost: int               # Sum of all execution costs
    coverage: str                           # "2/2" or "3/5" subtasks matched
    overall_confidence: float               # Avg confidence score
    
    @property
    def total_cost(self) -> int:
        """Total tokens to download and execute"""
        return self.total_download_cost + self.total_execution_cost
```

### 3.4 Pricing Calculation

```python
# How costs are calculated and returned

Download Cost (charged once per workflow):
├─ ohio_it1040 workflow: $200
├─ federal_1040 workflow: $250
└─ Total download: $450 (not $450 + $200 again if reused!)

Execution Cost (per execution):
├─ Ohio workflow execution: $800
├─ Federal workflow execution: $900
└─ Total execution: $1700

Total Cost = $450 + $1700 = $2150 tokens

Key Point: Download cost is DEDUPLICATED
If 3 subtasks use the same ohio_it1040 workflow:
├─ WRONG: 3 × $200 = $600
├─ CORRECT: $200 (counted once!)
└─ Code: Tracks unique workflow IDs
```

---

## Part 4: System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          USER / AGENT                                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ 1. Query: "File my Ohio taxes"
                                  ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                        PHASE 1: ESTIMATE                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│ POST /api/estimate                                                           │
│  ├─ Sanitizer: Remove PII, keep metadata                                    │
│  ├─ QueryDecomposer: Break into subtasks (Claude)                           │
│  ├─ RecursiveSearch: Elasticsearch (kNN + BM25)                             │
│  ├─ Recomposer: Generate 3-5 solution DAGs                                  │
│  ├─ Cache: Store solutions with session_id                                  │
│  └─ Return: 3-5 price estimates (summaries only)                            │
└─────────────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ 2. Solutions Summary
                                  │ session_id: "sess_abc123"
                                  │ options: [sol_1, sol_2, sol_3]
                                  ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AGENT DECISION                                        │
│  - Reviews pricing, confidence, coverage                                    │
│  - Selects best option (sol_1)                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ 3. Purchase: session_id + solution_id
                                  ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                        PHASE 2: PURCHASE                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│ POST /api/buy                                                                │
│  ├─ Retrieve: Get cached ExecutionDAG                                       │
│  ├─ Serialize: Full workflow details (steps, domain knowledge)              │
│  ├─ Charge: Deduct tokens from user account                                 │
│  ├─ Log: Audit trail for compliance                                         │
│  └─ Return: Full execution plan with all workflow details                   │
└─────────────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ 4. Execution Plan (full details)
                                  │ - All workflow steps
                                  │ - Edge cases to handle
                                  │ - Domain knowledge
                                  │ - Dependencies & order
                                  ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                     AGENT EXECUTION                                          │
│  - Follow steps in execution_order                                           │
│  - Fill in user's private data locally                                       │
│  - Execute workflows and return results                                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Part 5: Complete Example Flow

### Example: "File my Ohio 2024 taxes"

**Step 1: Query Decomposition (Claude)**

Input: "File my Ohio 2024 taxes"

Claude Output:
```json
{
  "subtasks": [
    {
      "text": "Calculate federal tax liability",
      "task_type": "tax_filing",
      "weight": 0.9,
      "rationale": "Required to determine federal tax owed and used in state calculations"
    },
    {
      "text": "File Ohio state taxes",
      "task_type": "tax_filing",
      "weight": 0.95,
      "rationale": "Main task - Ohio state income tax return"
    },
    {
      "text": "Handle local tax obligations",
      "task_type": "tax_filing",
      "weight": 0.7,
      "rationale": "Ohio has local jurisdictions (RITA) that may require separate filing"
    }
  ]
}
```

**Step 2: Elasticsearch Search**

For each subtask, search Elasticsearch:

```
Subtask 1: "Calculate federal tax liability"
├─ Query embedding: [1024-dim vector from JINA]
├─ kNN search: Find 10 closest workflows by vector similarity
├─ BM25 search: Find workflows matching "federal", "tax", "liability"
├─ Combine scores: federal_1040_w2 (score: 0.92)
└─ Result: federal_1040_w2 workflow

Subtask 2: "File Ohio state taxes"
├─ Query embedding: [1024-dim vector]
├─ kNN search: 10 closest vectors
├─ BM25 search: Match "ohio", "state", "taxes"
├─ Combine scores: ohio_w2_itemized_2024 (score: 0.95)
└─ Result: ohio_w2_itemized_2024 workflow

Subtask 3: "Handle local tax obligations"
├─ Query embedding: [1024-dim vector]
├─ kNN search: 10 closest vectors
├─ BM25 search: Match "local", "tax", "jurisdiction"
├─ Combine scores: ohio_rita_local_tax (score: 0.78)
└─ Result: ohio_rita_local_tax workflow
```

**Step 3: Create ExecutionDAG**

```python
DAG = ExecutionDAG(
    nodes={
        "subtask_0": SubtaskNode(
            id="subtask_0",
            description="Calculate federal tax liability",
            workflow=federal_1040_w2,
            dependencies=[],
            children=["subtask_1", "subtask_2"]
        ),
        "subtask_1": SubtaskNode(
            id="subtask_1",
            description="File Ohio state taxes",
            workflow=ohio_w2_itemized_2024,
            dependencies=["subtask_0"],  # Needs federal AGI
            children=[]
        ),
        "subtask_2": SubtaskNode(
            id="subtask_2",
            description="Handle local tax obligations",
            workflow=ohio_rita_local_tax,
            dependencies=["subtask_1"],  # Needs Ohio calculation
            children=[]
        )
    },
    root_ids=["subtask_0"],
    execution_order=["subtask_0", "subtask_1", "subtask_2"],
    total_download_cost=500 + 200 + 150 = 850,
    total_execution_cost=800 + 800 + 300 = 1900,
    coverage="3/3",
    overall_confidence=0.88
)
```

**Step 4: Return Estimate**

```json
{
  "session_id": "sess_xyz789",
  "solutions": [
    {
      "solution_id": "sol_1",
      "title": "Federal → Ohio → Local Tax Filing",
      "confidence_score": 0.88,
      "coverage": "3/3 subtasks matched",
      "pricing": {
        "download_cost": 850,
        "execution_cost": 1900,
        "total_cost": 2750
      }
    }
  ]
}
```

**Step 5: User Purchases (sol_1)**

```json
Request: {
  "session_id": "sess_xyz789",
  "solution_id": "sol_1"
}

Response: {
  "success": true,
  "execution_plan": {
    "nodes": [
      {
        "id": "subtask_0",
        "workflow": {
          "workflow_id": "federal_1040_w2",
          "title": "Federal 1040 (W2)",
          "steps": [
            {"step": 1, "thought": "...", "action": "..."},
            ...
          ],
          "edge_cases": [...],
          "domain_knowledge": [...]
        },
        "dependencies": [],
        "execution_order": [0, 1, 2]
      },
      {
        "id": "subtask_1",
        "workflow": {
          "workflow_id": "ohio_w2_itemized_2024",
          "title": "Ohio 2024 IT-1040",
          "steps": [...],
          ...
        },
        "dependencies": ["subtask_0"],
        "execution_order": [1, 2]
      },
      ...
    ]
  }
}
```

**Step 6: Agent Executes Plan**

```
Agent receives execution plan and:

1. Start with subtask_0 (federal_1040_w2)
   - Follow steps 1-15 from workflow
   - Fill in user's W2 data
   - Calculate federal tax
   - Output: Federal AGI, Federal tax liability

2. Then subtask_1 (ohio_w2_itemized_2024)
   - Follow steps 1-10 from workflow
   - Use federal AGI from step 1
   - Calculate Ohio state tax
   - Output: Ohio AGI, Ohio tax liability

3. Then subtask_2 (ohio_rita_local_tax)
   - Follow steps 1-5 from workflow
   - Use Ohio calculations from step 2
   - Calculate local RITA tax
   - Output: Local tax due

Result: Complete tax filing ready for submission
```

---

## Part 6: Key Concepts

### Workflow vs ExecutionDAG

| Aspect | Workflow | ExecutionDAG |
|--------|----------|-------------|
| **What** | Reusable template | Solution for specific task |
| **When Created** | Uploaded to marketplace | Generated on demand |
| **Storage** | Elasticsearch | Cache service |
| **Analogy** | Recipe in cookbook | Meal plan using recipes |
| **Example** | "Ohio 2024 IT-1040 Template" | "Tax filing for John's 2024 return" |
| **Cost** | Fixed (token_cost) | Calculated (download + execution) |

### Pricing Semantics

```
token_cost (download cost):
├─ One-time cost to "download" workflow from marketplace
├─ Charged when solution is purchased
├─ DEDUPLICATED: Only charged once per unique workflow
└─ Example: If 3 subtasks use ohio_it1040, charged once

execution_tokens (execution cost):
├─ Cost to execute workflow steps
├─ Charged per execution
├─ NOT deduplicated: Charged for each node in DAG
└─ Example: 3 nodes = charged 3x

Total Cost = (Sum of unique download_costs) + (Sum of all execution_costs)
```

### Privacy-First Architecture

```
User Data Flow:
┌──────────────────────┐
│ User's Private Data  │
│ - Name: John Smith   │  ← Stays local with user
│ - SSN: XXX-XX-1234   │  ← Never sent to marketplace
│ - Income: $100k      │  ← Never indexed
└──────────────────────┘
           │
           │ Extract public metadata
           ↓
┌──────────────────────┐
│ Public Query         │
│ - State: Ohio        │  → Sent to marketplace
│ - Year: 2024         │  → Indexed in Elasticsearch
│ - Form: W2           │  → Used for search
└──────────────────────┘
           │
           │ Find matching workflows
           ↓
┌──────────────────────┐
│ Workflows            │
│ - General templates  │  ← Generic, not for specific user
│ - Step instructions  │  ← Describe how to handle data
└──────────────────────┘
           │
           │ Execution plan (with steps, no private data)
           ↓
┌──────────────────────┐
│ User Executes        │
│ - Fills own data     │  ← Private data only used locally
│ - Follows steps      │
│ - Gets results       │
└──────────────────────┘
```

---

## Part 7: Troubleshooting

### Workflow Not Found in Search

**Symptoms**: Query returns no results

**Diagnosis**:
```python
# Check if workflow indexed
workflow_count = es_client.count()
print(f"Total workflows indexed: {workflow_count}")

# Check if embeddings generated
hit = es_client.get_by_id("workflow_id_123")
if "embedding" not in hit:
    print("ERROR: Workflow missing embedding")

# Check search score
results = es_client.hybrid_search("query text", top_k=100)
if not results:
    print("ERROR: No results even with top_k=100")
```

**Solutions**:
1. Re-index workflows: `decomposer.load_and_index_workflows()`
2. Check JINA API key: `echo $JINA_API_KEY`
3. Verify Elasticsearch connection: `es_client.es.ping()`

### High Pricing on Solutions

**Causes**:
1. Multiple similar workflows in DAG (not deduplicated)
2. Expensive workflows selected
3. Many subtasks generated (needs decomposition)

**Optimization**:
```python
# Check deduplication
unique_workflows = len(set(node.workflow_id for node in dag.nodes.values()))
if unique_workflows < len(dag.nodes):
    print(f"Deduplication working: {len(dag.nodes)} nodes, {unique_workflows} unique")

# Check execution costs
for node in dag.nodes.values():
    print(f"{node.workflow_id}: download={node.download_cost}, execution={node.execution_cost}")

# Consider fewer subtasks
subtasks = claude_service.decompose_task(query, min_subtasks=2, max_subtasks=4)
```

### Session Expired

**Cause**: Solutions cached for limited time (default: 1 hour)

**Solution**: Call `/api/estimate` again to get fresh session

---

## Summary

**Upload**: Workflows are stored in JSON, converted to embeddings, indexed in Elasticsearch

**Fetch**: Hybrid search (kNN + BM25) finds workflows matching user query

**Generate**: ExecutionDAG composes multiple workflows into execution plan with dependencies

**Execute**: Agent follows steps, fills private data, solves task

All while maintaining privacy and transparent pricing!
