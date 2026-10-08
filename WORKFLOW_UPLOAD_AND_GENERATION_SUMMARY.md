# Workflow Upload and Generation - Complete Summary

## Quick Answer

**How to upload a flow?**
1. Create JSON in `workflows.json` format
2. Call `load_and_index_workflows()` to embed and index
3. Or implement `POST /api/workflows` endpoint

**How does the system fetch flows?**
1. Elasticsearch hybrid search (kNN vector + BM25 text)
2. Claude decomposes complex tasks into subtasks
3. Recursive search finds best workflow for each subtask

**How does it generate execution plans?**
1. Recomposer matches workflows to subtasks
2. Builds ExecutionDAG with dependencies
3. Returns plan with steps, edge cases, and domain knowledge

---

## Complete Workflow Lifecycle

### Stage 1: Upload & Indexing

```
Developer creates workflow JSON
           ↓
Load from workflows.json
           ↓
Validate structure
           ↓
Generate text representation
           ↓
Embed with JINA (1024-dim vector)
           ↓
Index in Elasticsearch with full text + vector
           ↓
Also index individual steps as searchable nodes
           ↓
Ready for search and discovery
```

### Stage 2: Search (Phase 1)

```
User query: "File my Ohio taxes"
           ↓
Sanitize (remove PII, keep public metadata)
           ↓
Claude decomposes into subtasks
           ├─ Calculate federal tax (weight: 0.9)
           ├─ File Ohio state tax (weight: 0.95)
           └─ Handle local tax (weight: 0.7)
           ↓
For each subtask:
├─ Embed query (JINA)
├─ kNN search in Elasticsearch
├─ BM25 text search
├─ Combine and rank results
└─ Get best matching workflow
           ↓
Recompose workflows into 3-5 solutions (ExecutionDAGs)
           ↓
Cache solutions (with session_id)
           ↓
Return 3-5 price estimates (summaries only)
```

### Stage 3: Purchase (Phase 2)

```
User selects best solution (sol_1)
           ↓
Retrieve cached ExecutionDAG
           ↓
Charge user tokens
           ↓
Return full execution plan with:
├─ Complete workflow steps
├─ Edge cases
├─ Domain knowledge
├─ Execution order
└─ Dependencies
           ↓
Agent follows plan, fills private data, solves task
```

---

## Workflow JSON Structure

```json
{
  "workflow_id": "ohio_w2_itemized_2024",          // Unique ID
  "title": "Ohio 2024 IT-1040 (W2, Itemized)",     // Display name
  "task_type": "tax_filing",                       // Category
  "description": "Complete Ohio state income tax filing for W2 employees with itemized deductions",
  
  "token_cost": 200,                               // Download cost (one-time)
  "execution_tokens": 800,                         // Execution cost (per run)
  
  "state": "ohio",                                 // Geographic filter
  "year": 2024,                                    // Year filter
  "rating": 4.8,                                   // Quality (0-5)
  "usage_count": 47,                               // Popularity
  "tags": ["tax", "ohio", "w2", "itemized"],       // Searchable tags
  "requirements": ["W2 forms", "itemized deduction records"],  // Prerequisites
  
  "steps": [                                       // How to solve
    {
      "step": 1,
      "thought": "Why this step matters",
      "action": "web_search",
      "query": "What to search for",
      "edge_case": "Special scenario",
      "validation": "How to verify result"
    }
    // ... more steps
  ],
  
  "edge_cases": [                                  // Known exceptions
    {
      "scenario": "Multiple tax jurisdictions",
      "solution": "Handle this way"
    }
  ],
  
  "domain_knowledge": [                            // Key concepts
    {
      "concept": "Ohio SALT cap",
      "explanation": "Ohio allows full property tax deduction"
    }
  ],
  
  "examples": [                                    // Sample usage
    {
      "input": "W2 data for Ohio resident",
      "output": "Calculated Ohio tax",
      "notes": "This example shows standard case"
    }
  ]
}
```

---

## Uploading Workflows: Three Methods

### Method 1: Add to workflows.json (Current)

```bash
1. Open backend/workflows.json
2. Add new workflow object to "workflows" array
3. Save file
4. Run setup script:
   python backend/setup_elastic.py
```

### Method 2: API Endpoint (To Implement)

```bash
curl -X POST http://localhost:5000/api/workflows \
  -H "Content-Type: application/json" \
  -d @workflow.json
```

### Method 3: Programmatic

```python
from backend.workflow_loader import load_workflows_from_json
from backend.query_decomposer import RecursiveQueryDecomposer

# Load and index
decomposer = RecursiveQueryDecomposer()
decomposer.load_and_index_workflows("workflows.json")

# Individual workflow
workflow = Workflow.from_dict(workflow_dict)
full_text = workflow_to_text(workflow)
embedding = embedder.embed([full_text])[0]
doc = prepare_for_indexing(workflow, full_text, embedding)
elastic_client.index(index="workflows", id=workflow.workflow_id, document=doc)
```

---

## Search Process: How Workflows Are Found

### Step 1: Query Processing

```
Input: "File my Ohio 2024 taxes with W2 income"
           ↓
Sanitize: Remove PII (names, SSN, income)
Output: "File taxes with W2 income"  ← Safe to send to marketplace
```

### Step 2: Query Embedding

```
Query text → JINA Embeddings API
           ↓
[1.2, -0.5, 0.8, ... (1024 dimensions)]  ← Semantic representation
```

### Step 3: Elasticsearch Hybrid Search

```
Elasticsearch receives:
├─ Query embedding: [1024-dim vector]
├─ Query text: "File taxes with W2 income"
└─ Filters: {state: "ohio", year: 2024}

Executes two searches in parallel:

1. kNN Search (Semantic):
   "Find workflows with similar meaning"
   ├─ Compare query vector to all workflow vectors
   ├─ Find 10 closest by cosine distance
   └─ Boost: 0.7 (70% weight)

2. BM25 Search (Keyword):
   "Find workflows mentioning these terms"
   ├─ Match "ohio" (keyword)
   ├─ Match "taxes" (keyword)
   ├─ Match "W2" (keyword)
   └─ Boost: 0.3 (30% weight)

Combine scores:
final_score = knn_score × 0.7 + bm25_score × 0.3

Top results:
├─ ohio_w2_itemized_2024 (score: 0.92)
├─ ohio_w2_standard_2024 (score: 0.85)
├─ federal_1040_w2 (score: 0.78)
└─ ...
```

### Step 4: Recursive Scoring & Decomposition

```
Best match score: 0.92 > threshold (0.8)? ✓
→ Accept as direct match

If score < 0.8:
├─ Claude decomposes into subtasks
├─ Search each subtask separately
├─ Combine results into composite plan
└─ If still weak, recursively split hard subtasks
```

---

## Execution Plan Generation

### Step 1: SearchPlan → ExecutionDAG

```
SearchPlan:
├─ workflows: [ohio_it1040, federal_1040, ohio_rita]
├─ subtasks: [
│    {text: "Calculate federal tax", weight: 0.9},
│    {text: "File Ohio state tax", weight: 0.95},
│    {text: "Handle local tax", weight: 0.7}
│  ]
└─ overall_score: 0.88

Convert to ExecutionDAG:
├─ Node 1: Subtask[0] → ohio_it1040 workflow
│  └─ dependencies: []
│  └─ children: [Node 2]
│
├─ Node 2: Subtask[1] → federal_1040 workflow
│  └─ dependencies: [Node 1]
│  └─ children: [Node 3]
│
└─ Node 3: Subtask[2] → ohio_rita workflow
   └─ dependencies: [Node 2]
   └─ children: []

Execution order: [Node 1 → Node 2 → Node 3]
```

### Step 2: Pricing Calculation

```
Download costs (deduplicated):
├─ ohio_it1040: $200 (counted once, reused in 2 subtasks)
├─ federal_1040: $250
├─ ohio_rita: $150
└─ Total: $600

Execution costs (per node):
├─ Node 1: $800
├─ Node 2: $800
├─ Node 3: $300
└─ Total: $1,900

Total cost: $600 + $1,900 = $2,500
```

### Step 3: Complete Execution Plan

```json
{
  "nodes": [
    {
      "id": "subtask_0",
      "description": "File Ohio taxes",
      "workflow": {
        "workflow_id": "ohio_it1040",
        "title": "Ohio 2024 IT-1040",
        "steps": [
          {
            "step": 1,
            "thought": "Critical first step",
            "action": "web_search",
            "query": "Ohio tax jurisdiction for {city}"
          },
          // ... 10+ more steps
        ],
        "edge_cases": [
          {
            "scenario": "Multiple jurisdictions",
            "solution": "Use primary residence"
          }
        ],
        "domain_knowledge": [
          {
            "concept": "No SALT cap in Ohio",
            "explanation": "Can deduct full property tax"
          }
        ]
      },
      "dependencies": [],
      "execution_order": [0, 1, 2]
    },
    // ... Node 2, Node 3
  ],
  
  "execution_order": ["subtask_0", "subtask_1", "subtask_2"],
  "root_ids": ["subtask_0"],
  
  "pricing": {
    "total_download_cost": 600,
    "total_execution_cost": 1900,
    "total_cost_tokens": 2500
  }
}
```

---

## Key API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/workflows` | GET | List all workflows |
| `/api/search` | POST | Search workflows |
| `/api/estimate` | POST | Get pricing estimates (Phase 1) |
| `/api/buy` | POST | Purchase & get execution plan (Phase 2) |
| `/api/workflows` | POST | Upload new workflow (to implement) |

---

## Data Storage & Indexing

### Elasticsearch Index Structure

```
Index Name: "workflows"

Mappings:
├─ workflow_id (keyword) - Unique ID
├─ title (text) - Full-text searchable
├─ description (text) - Full-text searchable
├─ task_type (keyword) - Category filter
├─ state (keyword) - Geographic filter
├─ year (integer) - Year filter
├─ tags (keyword) - Multiple tags
├─ embedding (dense_vector, 1024 dims) - kNN search
├─ rating (float) - Quality score
├─ usage_count (integer) - Popularity
├─ steps (object, disabled) - Not searchable (too large)
├─ edge_cases (object, disabled) - Not searchable
└─ domain_knowledge (text) - Partially searchable

Queries:
├─ kNN: Find similar vectors (semantic search)
├─ BM25: Match keywords (text search)
└─ Combine: Hybrid search with weighted scores
```

### Cache Service Structure

```
Session-based caching:
├─ Key: session_id (e.g., "sess_abc123")
├─ Value: {
│    "sol_1": ExecutionDAG {...},
│    "sol_2": ExecutionDAG {...},
│    "sol_3": ExecutionDAG {...}
│  }
└─ TTL: 1 hour (user must purchase within time)

Usage:
├─ Phase 1: Cache solutions with session_id
└─ Phase 2: Retrieve cached solution with session_id
```

---

## Performance Characteristics

### Search Performance

| Operation | Time | Notes |
|-----------|------|-------|
| Query embedding (JINA) | ~500ms | Network call to JINA API |
| Elasticsearch search | ~50ms | Local Elasticsearch, optimized |
| Claude decomposition | ~2-3s | LLM reasoning, slower |
| Total Phase 1 | ~4-5s | Mostly Claude time |

### Scalability

| Metric | Capacity |
|--------|----------|
| Workflows indexed | 10,000+ (tested) |
| Concurrent searches | 100+ (Elasticsearch) |
| Subtasks per task | 2-8 (Claude limit) |
| Solutions cached | 5 per session |
| Session TTL | 1 hour |

---

## Example: Complete Tax Filing Flow

```
1. USER QUERY
   "File my 2024 Ohio taxes - W2 income, married filing jointly, 
    itemized deductions"

2. SANITIZATION
   Remove: Name, SSN, income amount, address
   Keep: State (Ohio), Year (2024), Filing status, Deduction type

3. DECOMPOSITION (Claude)
   - Subtask 1: "Calculate federal taxable income" (weight: 0.9)
   - Subtask 2: "File Ohio state tax return" (weight: 0.95)
   - Subtask 3: "Calculate local RITA tax" (weight: 0.7)

4. SEARCH (Elasticsearch)
   - Subtask 1 → federal_1040_w2 (score: 0.91)
   - Subtask 2 → ohio_it1040_w2_itemized (score: 0.96)
   - Subtask 3 → ohio_rita_local (score: 0.82)

5. BUILD DAG (Recomposer)
   Node 1: federal_1040_w2 → depends on nothing
   Node 2: ohio_it1040_w2 → depends on Node 1
   Node 3: ohio_rita_local → depends on Node 2

6. ESTIMATE (Phase 1)
   Returns: [
     {
       solution_id: "sol_1",
       confidence: 0.89,
       total_cost: 2100 tokens
     }
   ]

7. USER CONFIRMS (Phase 2)
   POST /api/buy with solution_id

8. EXECUTION PLAN RETURNED
   Full workflows with:
   - All steps for each workflow
   - Edge cases to watch for
   - Domain knowledge to apply
   - Execution dependencies

9. AGENT EXECUTES
   - Follow steps in order
   - Fill in user's private data
   - Get tax filing result
```

---

## Summary Table

| Aspect | Details |
|--------|---------|
| **Upload Method** | Add JSON to workflows.json, call load_and_index_workflows() |
| **Search Type** | Hybrid: kNN (semantic) + BM25 (keyword) |
| **Vectorization** | JINA Embeddings (1024-dimensional) |
| **Storage** | Elasticsearch (cloud-hosted) |
| **Decomposition** | Claude LLM (2-8 subtasks max) |
| **Plan Generation** | Recomposer builds ExecutionDAG with dependencies |
| **Pricing** | Download (deduplicated) + Execution (per node) |
| **Privacy** | Public sanitized query + Private local execution |
| **Phases** | Phase 1 (estimate) → Phase 2 (purchase + plan) |
| **Caching** | Session-based, 1-hour TTL |
| **API** | REST endpoints for all operations |

All workflows are reusable templates that compose into custom execution plans!
