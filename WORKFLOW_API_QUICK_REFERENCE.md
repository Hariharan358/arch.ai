# Workflow Marketplace API - Quick Reference

## API Endpoints

### Phase 1: Search & Estimate Pricing

#### `POST /api/estimate`
Get price estimates for a task without purchasing

**Request**:
```json
{
  "query": "File my Ohio taxes",
  "context": {"state": "Ohio", "year": 2024},
  "top_k": 5
}
```

**Response** (200 OK):
```json
{
  "session_id": "sess_abc123",
  "solutions": [
    {
      "solution_id": "sol_1",
      "title": "Solution title",
      "confidence_score": 0.95,
      "coverage": "2/2 subtasks",
      "pricing": {
        "download_cost": 200,
        "execution_cost": 800,
        "total_cost": 1000
      }
    }
  ]
}
```

**Error** (503):
```json
{
  "error": "Orchestrator not configured. Ensure config.py and orchestrator.py are present."
}
```

---

### Phase 2: Purchase & Get Execution Plan

#### `POST /api/buy`
Purchase a solution and get the full execution plan

**Request**:
```json
{
  "session_id": "sess_abc123",
  "solution_id": "sol_1",
  "user_id": "user_123"
}
```

**Response** (200 OK):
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
          "title": "Ohio 2024 IT-1040",
          "steps": [
            {
              "step": 1,
              "thought": "Critical insight",
              "action": "web_search",
              "query": "Search query template"
            }
          ],
          "edge_cases": ["edge case 1", "edge case 2"],
          "domain_knowledge": ["concept 1", "concept 2"]
        },
        "dependencies": [],
        "children": ["subtask_1"]
      }
    ],
    "execution_order": ["subtask_0", "subtask_1"],
    "pricing": {
      "total_download_cost": 200,
      "total_execution_cost": 800,
      "total_cost_tokens": 1000
    }
  },
  "receipt": {
    "user_id": "user_123",
    "total_cost": 1000,
    "remaining_credits": 9000
  }
}
```

**Error** (404):
```json
{
  "error": "Solution not found or expired"
}
```

**Error** (402):
```json
{
  "error": "Payment failed",
  "details": {"reason": "Insufficient credits"}
}
```

---

### Browse & List

#### `GET /api/workflows`
List all available workflows

**Response** (200 OK):
```json
{
  "workflows": [
    {
      "workflow_id": "ohio_w2_itemized_2024",
      "title": "Ohio 2024 IT-1040 (W2, Itemized, Married)",
      "task_type": "tax_filing",
      "description": "File Ohio taxes...",
      "rating": 4.8,
      "usage_count": 47,
      "tags": ["tax", "ohio", "w2"],
      "download_cost": 200,
      "execution_cost": 800,
      "total_cost": 1000
    }
  ],
  "count": 42
}
```

---

#### `POST /api/search`
Search for workflows (hybrid search)

**Request**:
```json
{
  "task_type": "tax_filing",
  "state": "ohio",
  "query": "W2 taxes"
}
```

**Response** (200 OK):
```json
{
  "results": [
    {
      "workflow_id": "ohio_w2_itemized_2024",
      "title": "Ohio 2024 IT-1040...",
      "match_percentage": 92
    }
  ],
  "count": 5,
  "query": {...}
}
```

---

### Upload Workflows

#### `POST /api/workflows` (to implement)
Upload a new workflow to marketplace

**Request**:
```json
{
  "workflow_id": "my_workflow_123",
  "title": "My Custom Workflow",
  "task_type": "general",
  "description": "What this workflow does",
  "download_cost": 100,
  "execution_tokens": 500,
  "state": "california",
  "year": 2024,
  "tags": ["custom", "workflow"],
  "requirements": ["data file", "api key"],
  "steps": [
    {
      "step": 1,
      "thought": "First step insight",
      "action": "web_search",
      "query": "search template"
    }
  ],
  "edge_cases": ["edge case 1"],
  "domain_knowledge": ["domain concept"]
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "workflow_id": "my_workflow_123",
  "message": "Workflow uploaded and indexed successfully"
}
```

---

## Model Objects

### Workflow Object

```json
{
  "workflow_id": "string",           // Unique identifier
  "title": "string",                 // Display title
  "task_type": "string",             // tax_filing, travel_planning, etc.
  "description": "string",           // What this workflow does
  "download_cost": 200,              // One-time download cost (tokens)
  "execution_cost": 800,             // Per-execution cost (tokens)
  "total_cost": 1000,                // download_cost + execution_cost
  
  "state": "ohio",                   // Geographic filter (optional)
  "location": "string",              // City/country (optional)
  "year": 2024,                      // Year filter (optional)
  "rating": 4.8,                     // Quality rating (0-5)
  "usage_count": 47,                 // Popularity metric
  "tags": ["tax", "ohio", "w2"],     // Categorization tags
  "requirements": ["W2 forms", ...], // Prerequisites
  
  "steps": [
    {
      "step": 1,
      "thought": "Critical insight about this step",
      "action": "web_search | calculate | compare | etc.",
      "query": "Template or formula",
      "edge_case": "Important edge case",
      "validation": "How to validate result"
    }
  ],
  
  "edge_cases": [
    {"scenario": "...", "solution": "..."}
  ],
  
  "domain_knowledge": [
    {"concept": "...", "explanation": "..."}
  ],
  
  "examples": [
    {"input": "...", "output": "...", "notes": "..."}
  ]
}
```

### ExecutionDAG Object

```json
{
  "nodes": [
    {
      "id": "subtask_0",
      "description": "Task description",
      "workflow": { /* full workflow object */ },
      "dependencies": [],
      "children": ["subtask_1"],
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
}
```

---

## Code Examples

### Python: Search & Estimate

```python
import requests

# Configuration
API_URL = "http://localhost:5000"
HEADERS = {"Content-Type": "application/json"}

# Step 1: Get estimates
response = requests.post(
    f"{API_URL}/api/estimate",
    json={
        "query": "File my Ohio taxes with W2 income",
        "context": {"state": "Ohio", "year": 2024},
        "top_k": 5
    },
    headers=HEADERS
)

estimate = response.json()
session_id = estimate["session_id"]
solutions = estimate["solutions"]

print(f"Found {len(solutions)} solutions:")
for i, sol in enumerate(solutions):
    print(f"  {i+1}. {sol['title']}")
    print(f"     Price: {sol['pricing']['total_cost']} tokens")
    print(f"     Confidence: {sol['confidence_score']:.0%}")

# Step 2: Purchase best solution
best_solution = solutions[0]
response = requests.post(
    f"{API_URL}/api/buy",
    json={
        "session_id": session_id,
        "solution_id": best_solution["solution_id"],
        "user_id": "user_123"
    },
    headers=HEADERS
)

purchase = response.json()
execution_plan = purchase["execution_plan"]

# Step 3: Use execution plan
for node in execution_plan["nodes"]:
    print(f"\nExecute: {node['description']}")
    workflow = node["workflow"]
    for step in workflow["steps"][:3]:  # First 3 steps
        print(f"  Step {step['step']}: {step['thought']}")
```

### JavaScript: Search & Purchase

```javascript
// Configuration
const API_URL = 'http://localhost:5000';

// Step 1: Get estimates
async function getEstimates() {
  const response = await fetch(`${API_URL}/api/estimate`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      query: "File my Ohio taxes",
      context: {state: "Ohio", year: 2024},
      top_k: 5
    })
  });
  return response.json();
}

// Step 2: Purchase
async function purchaseSolution(sessionId, solutionId) {
  const response = await fetch(`${API_URL}/api/buy`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      session_id: sessionId,
      solution_id: solutionId,
      user_id: "user_123"
    })
  });
  return response.json();
}

// Usage
const estimate = await getEstimates();
const sessionId = estimate.session_id;
const solutionId = estimate.solutions[0].solution_id;

const plan = await purchaseSolution(sessionId, solutionId);
console.log("Execution Plan:", plan.execution_plan);
```

---

## Common Patterns

### Pattern 1: Simple Query → Execute

```
1. User asks: "Help me file taxes"
2. POST /api/estimate → Get session_id, solutions
3. User selects best (or auto-select highest confidence)
4. POST /api/buy → Get execution_plan
5. Agent executes plan
```

### Pattern 2: Multi-Solution Comparison

```
1. POST /api/estimate → Get 5 solutions
2. Compare by:
   - Cost: total_cost (pricing)
   - Confidence: confidence_score
   - Coverage: coverage (how many subtasks matched)
3. User chooses best tradeoff
4. POST /api/buy → Purchase
```

### Pattern 3: Workflow Discovery

```
1. Browse: GET /api/workflows (see all)
2. Search: POST /api/search (find specific)
3. Inspect: Pick one to see full details
4. Estimate: POST /api/estimate (with specific workflow filter)
5. Purchase: POST /api/buy (if it fits)
```

---

## Pricing Notes

### Download Cost

- Charged **once per unique workflow**
- Deduplicated if workflow used in multiple subtasks
- Includes: Full workflow steps, edge cases, domain knowledge

**Example**:
```
3 subtasks using same ohio_it1040:
- Without dedup: 3 × $200 = $600 ❌
- With dedup: $200 ✓
```

### Execution Cost

- Charged **per execution** (per node in DAG)
- NOT deduplicated
- Includes: Running the workflow steps

**Example**:
```
2 subtasks (same workflow):
- Download: $200 (once)
- Execution: 2 × $800 = $1,600 (once per node)
- Total: $1,800
```

---

## Rate Limiting

(Not currently implemented, but important to know)

- Limit: 100 requests/minute per user
- Burst: 200 requests per 10 seconds
- Headers: `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created (workflow uploaded) |
| 400 | Bad request (missing fields, invalid JSON) |
| 402 | Payment required (insufficient credits) |
| 404 | Not found (workflow, session, solution) |
| 500 | Server error |
| 503 | Service unavailable (Elasticsearch down) |

---

## Debugging

### Check if API is running
```bash
curl http://localhost:5000/health
```

### Test estimate endpoint
```bash
curl -X POST http://localhost:5000/api/estimate \
  -H "Content-Type: application/json" \
  -d '{
    "query": "File my taxes",
    "context": {"state": "ohio"},
    "top_k": 3
  }'
```

### Check Elasticsearch
```python
from backend.elastic_client import ElasticClient
es = ElasticClient()
count = es.count()
print(f"Workflows indexed: {count}")
```

### Check Claude service
```python
from backend.services.claude_service import ClaudeService
service = ClaudeService(api_key="your_key")
result = service.decompose_task("File my taxes")
print(result)  # Should show subtasks
```

---

## Workflow JSON Template

Copy this to create a new workflow:

```json
{
  "workflow_id": "unique_id",
  "title": "User-friendly title",
  "task_type": "tax_filing",
  "state": "california",
  "year": 2024,
  "description": "What this workflow does in detail",
  "download_cost": 200,
  "execution_tokens": 800,
  "rating": 5.0,
  "usage_count": 0,
  "tags": ["tag1", "tag2"],
  "requirements": ["requirement1"],
  "steps": [
    {
      "step": 1,
      "thought": "Why this step matters",
      "action": "web_search",
      "query": "What to search for",
      "validation": "How to validate result"
    }
  ],
  "edge_cases": [
    {
      "scenario": "When X happens",
      "solution": "Do Y instead"
    }
  ],
  "domain_knowledge": [
    {
      "concept": "Important concept",
      "explanation": "Why it's important"
    }
  ],
  "examples": [
    {
      "input": "Example input",
      "output": "Expected output",
      "notes": "Notes about this example"
    }
  ]
}
```

---

## Workflow Upload Checklist

- [ ] workflow_id is unique
- [ ] title is clear and descriptive
- [ ] task_type is valid (tax_filing, travel_planning, etc.)
- [ ] description explains what workflow does
- [ ] Steps are numbered starting from 1
- [ ] Each step has "thought", "action", "query/formula"
- [ ] Edge cases documented with scenario + solution
- [ ] Domain knowledge explains key concepts
- [ ] Examples show typical usage
- [ ] Requirements list all prerequisites
- [ ] Rating is realistic (0-5)
- [ ] download_cost reflects complexity
- [ ] execution_tokens estimated for user benefit
