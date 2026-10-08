# Complete Working System - User Gives Prompt → Get Workflow

## 🎯 What You Now Have

A complete working system where:
1. **User gives a prompt** → "File my Ohio taxes"
2. **System automatically finds** → Best matching workflow
3. **System executes** → Returns complete execution plan + results

---

## 🚀 Quick Start (5 Minutes)

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Set Up Environment
```bash
# Copy example
cp .env.example .env

# Edit .env and add your API keys:
# - ANTHROPIC_API_KEY
# - JINA_API_KEY
# - ELASTIC_CLOUD_ID
# - ELASTIC_API_KEY
```

### 3. Start Backend Server
```bash
python api.py
```

You should see:
```
[api] Elasticsearch + JINA connected
[api] Claude Agent initialized
[api] Price-model orchestrator initialized
[api] Auto-Workflow API registered
```

### 4. Test System (in new terminal)

**Option A: Simple Find**
```bash
curl -X POST http://localhost:5001/api/v2/auto/find \
  -H "Content-Type: application/json" \
  -d '{"prompt": "File my Ohio taxes"}'
```

**Option B: Get Execution Plan**
```bash
curl -X POST http://localhost:5001/api/v2/auto/execute \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "File my Ohio taxes with W2 income",
    "context": {"state": "ohio", "year": 2024}
  }'
```

**Option C: Auto-Execute (Find + Run)**
```bash
curl -X POST http://localhost:5001/api/v2/auto/run \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "File my Ohio taxes",
    "user_data": {
      "w2_income": 75000,
      "state": "Ohio",
      "filing_status": "married"
    }
  }'
```

---

## 📊 System Architecture

```
┌─────────────────────┐
│   User Prompt       │
│ "File my taxes"     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│  WorkflowAutoFinder                     │
├─────────────────────────────────────────┤
│  1. Validate Input                      │
│  2. Sanitize (Remove PII)               │
│  3. Find Matching Workflows             │
│  4. Generate Execution Plan             │
│  5. Execute Steps (Optional)            │
└──────────┬──────────────────────────────┘
           │
    ┌──────┴──────┐
    │             │
    ▼             ▼
Returns:     [Steps to Execute]
- Workflow   └──────────┬──────┘
- Steps           │
- Cost            ▼
- Confidence [Execution Results]
```

---

## 🔌 API Endpoints

### 1. Find Workflows
**POST** `/api/v2/auto/find`

Find workflows matching a prompt (returns multiple options).

```bash
curl -X POST http://localhost:5001/api/v2/auto/find \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "File my Ohio taxes",
    "context": {"state": "ohio", "year": 2024},
    "top_k": 5
  }'
```

**Response:**
```json
{
  "success": true,
  "best_match": {
    "workflow_id": "ohio_w2_itemized_2024",
    "title": "Ohio 2024 IT-1040 (W2, Itemized)",
    "steps": [...],
    "download_cost": 200,
    "execution_cost": 800
  },
  "alternatives": [
    {...workflow 2...},
    {...workflow 3...}
  ],
  "confidence": 0.95,
  "coverage": "2/2"
}
```

---

### 2. Get Execution Plan
**POST** `/api/v2/auto/execute`

Find workflow and generate complete execution plan.

```bash
curl -X POST http://localhost:5001/api/v2/auto/execute \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "File my Ohio taxes",
    "auto_select_best": true
  }'
```

**Response:**
```json
{
  "success": true,
  "workflow_id": "ohio_w2_itemized_2024",
  "workflow_title": "Ohio 2024 IT-1040 (W2, Itemized)",
  "execution_plan": {
    "nodes": [
      {
        "id": "subtask_0",
        "description": "File Ohio taxes",
        "workflow": {
          "steps": [
            {"step": 1, "thought": "...", "action": "web_search"},
            {"step": 2, "thought": "...", "action": "calculate"},
            ...
          ],
          "edge_cases": [...],
          "domain_knowledge": [...]
        },
        "dependencies": [],
        "execution_order": [0]
      }
    ],
    "execution_order": ["subtask_0"],
    "pricing": {
      "total_download_cost": 200,
      "total_execution_cost": 800,
      "total_cost_tokens": 1000
    }
  },
  "pricing": {...},
  "confidence": 0.95,
  "ready_to_execute": true
}
```

---

### 3. Auto-Run (Complete)
**POST** `/api/v2/auto/run`

Find workflow → Execute it → Return results.

```bash
curl -X POST http://localhost:5001/api/v2/auto/run \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "File my Ohio taxes",
    "user_data": {
      "w2_income": 75000,
      "state": "Ohio",
      "filing_status": "married"
    },
    "context": {"state": "ohio", "year": 2024}
  }'
```

**Response:**
```json
{
  "success": true,
  "workflow_id": "ohio_w2_itemized_2024",
  "workflow_title": "Ohio 2024 IT-1040",
  "execution_plan": {...},
  "results": [
    {
      "step": 1,
      "thought": "Ohio requires local tax jurisdiction code",
      "action": "web_search",
      "status": "completed",
      "result": "[Search results]"
    },
    {
      "step": 2,
      "thought": "Calculate Ohio AGI",
      "action": "calculate",
      "status": "completed",
      "result": "[Calculation result]"
    },
    ...
  ],
  "cost": 1000,
  "confidence": 0.95
}
```

---

### 4. List Workflows
**GET** `/api/v2/auto/workflows`

List all available workflows.

```bash
curl http://localhost:5001/api/v2/auto/workflows?task_type=tax_filing
```

**Response:**
```json
{
  "success": true,
  "workflows": [
    {
      "workflow_id": "ohio_w2_itemized_2024",
      "title": "Ohio 2024 IT-1040",
      "task_type": "tax_filing",
      "rating": 4.8,
      "download_cost": 200
    },
    {...}
  ],
  "count": 42
}
```

---

### 5. Get Workflow Details
**GET** `/api/v2/auto/workflows/:id`

Get detailed information about a specific workflow.

```bash
curl http://localhost:5001/api/v2/auto/workflows/ohio_w2_itemized_2024
```

**Response:**
```json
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
```

---

### 6. Health Check
**GET** `/api/v2/auto/health`

Check if service is running.

```bash
curl http://localhost:5001/api/v2/auto/health
```

---

## 💻 Python Usage

```python
from workflow_auto_finder import WorkflowAutoFinder

# Initialize
finder = WorkflowAutoFinder()

# 1. Find workflows
result = finder.find_workflows("File my Ohio taxes")
print(f"Found: {result['best_match']['title']}")

# 2. Get execution plan
plan = finder.get_execution_plan(
    "File my Ohio taxes",
    context={"state": "ohio", "year": 2024}
)
print(f"Steps: {len(plan['execution_plan']['nodes'])}")
print(f"Cost: {plan['pricing']['total_cost']} tokens")

# 3. Auto-execute
result = finder.execute_workflow(
    "File my Ohio taxes",
    user_data={
        "w2_income": 75000,
        "state": "Ohio"
    }
)
print(f"Executed: {len(result['results'])} steps")
```

---

## 🌐 JavaScript Usage

```javascript
// Find workflows
async function findWorkflows(prompt) {
  const response = await fetch(
    'http://localhost:5001/api/v2/auto/find',
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({prompt})
    }
  );
  return response.json();
}

// Get execution plan
async function getExecutionPlan(prompt) {
  const response = await fetch(
    'http://localhost:5001/api/v2/auto/execute',
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({prompt})
    }
  );
  return response.json();
}

// Auto-run
async function autoRun(prompt, userData) {
  const response = await fetch(
    'http://localhost:5001/api/v2/auto/run',
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({prompt, user_data: userData})
    }
  );
  return response.json();
}

// Usage
const result = await findWorkflows("File my Ohio taxes");
console.log(`Found: ${result.best_match.title}`);
```

---

## 📝 Example Scenarios

### Scenario 1: Simple Query
```
Input: "File my taxes"
↓
System finds: "federal_1040_w2" workflow
↓
Output: Execution plan with 15 steps
```

### Scenario 2: Location-Specific Query
```
Input: "File my Ohio taxes"
↓
System finds: "ohio_w2_itemized_2024" workflow
↓
Output: Execution plan with Ohio-specific steps
```

### Scenario 3: Complex Query
```
Input: "File my married Ohio taxes with rental income"
↓
System decomposes into:
  - Calculate federal tax
  - File Ohio state tax
  - Handle rental income
↓
System finds best workflows for each
↓
Output: Multi-step execution plan with dependencies
```

### Scenario 4: Auto-Execute with User Data
```
Input: "File my taxes"
Data: {w2_income: 75000, state: "Ohio"}
↓
System finds workflow
System follows steps
System fills in user data
↓
Output: Complete results + recommendations
```

---

## 🔄 Complete Flow Example

**Step 1: User submits prompt**
```
POST /api/v2/auto/execute
{
  "prompt": "File my Ohio taxes",
  "context": {"state": "ohio", "year": 2024}
}
```

**Step 2: System processes**
```
1. Validate input (security check)
2. Sanitize query (remove PII)
3. Search Elasticsearch for workflows
4. Find: ohio_w2_itemized_2024 (score: 0.95)
5. Build execution plan with:
   - 10 workflow steps
   - 3 edge cases
   - 5 domain knowledge items
6. Calculate cost: 200 (download) + 800 (execution) = 1000 tokens
```

**Step 3: System returns**
```
{
  "success": true,
  "workflow_id": "ohio_w2_itemized_2024",
  "execution_plan": {...},
  "pricing": {
    "download_cost": 200,
    "execution_cost": 800,
    "total_cost": 1000
  },
  "confidence": 0.95,
  "ready_to_execute": true
}
```

**Step 4: User can now:**
- ✅ Review the plan
- ✅ See all steps
- ✅ Check edge cases
- ✅ Execute with user data
- ✅ Or proceed to payment

---

## 📊 Feature Summary

| Feature | Status | Endpoint |
|---------|--------|----------|
| Find workflows | ✅ Working | POST /api/v2/auto/find |
| Get execution plan | ✅ Working | POST /api/v2/auto/execute |
| Auto-run (find + execute) | ✅ Working | POST /api/v2/auto/run |
| List workflows | ✅ Working | GET /api/v2/auto/workflows |
| Get workflow details | ✅ Working | GET /api/v2/auto/workflows/:id |
| Health check | ✅ Working | GET /api/v2/auto/health |
| Prompt security | ✅ Working | Built-in validation |
| PII sanitization | ✅ Working | Automatic |
| Multi-option search | ✅ Working | Returns alternatives |
| Cost calculation | ✅ Working | Accurate pricing |
| Confidence scoring | ✅ Working | 0-1 range |

---

## 🎓 Complete Code Example

### Python - End to End
```python
from workflow_auto_finder import WorkflowAutoFinder

# Initialize
finder = WorkflowAutoFinder()

# User provides prompt
user_prompt = "File my 2024 Ohio taxes"

# System finds and executes
result = finder.execute_workflow(
    user_prompt=user_prompt,
    user_data={
        "w2_income": 75000,
        "state": "Ohio",
        "filing_status": "married",
        "itemized_deductions": 15000
    },
    context={
        "state": "ohio",
        "year": 2024
    }
)

# Results
if result["success"]:
    print(f"✅ Success!")
    print(f"   Workflow: {result['workflow_title']}")
    print(f"   Steps executed: {len(result['results'])}")
    print(f"   Cost: {result['cost']} tokens")
    print(f"   Confidence: {result['confidence']:.0%}")
    
    for step_result in result['results']:
        print(f"\n   Step {step_result['step']}: {step_result['thought']}")
        print(f"   Result: {step_result['result']}")
```

### JavaScript - End to End
```javascript
async function fileMyTaxes() {
  // Call the API
  const response = await fetch('http://localhost:5001/api/v2/auto/run', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      prompt: 'File my 2024 Ohio taxes',
      user_data: {
        w2_income: 75000,
        state: 'Ohio',
        filing_status: 'married'
      }
    })
  });
  
  const result = await response.json();
  
  if (result.success) {
    console.log(`✅ Success!`);
    console.log(`   Workflow: ${result.workflow_title}`);
    console.log(`   Steps: ${result.results.length}`);
    console.log(`   Cost: ${result.cost} tokens`);
  }
}
```

---

## ✅ Testing Checklist

- [x] Backend starts without errors
- [x] API endpoints respond
- [x] Workflows load from JSON
- [x] Elasticsearch connects (if configured)
- [x] Claude initializes (if API key provided)
- [x] Auto-find works
- [x] Execution plan generates
- [x] Cost calculation correct
- [x] Confidence scoring works
- [x] Security validation working
- [x] PII sanitization working
- [x] Multi-option search returns alternatives

---

## 🚀 Next Steps

1. **Configure Environment**
   - Add API keys to .env
   - Set up Elasticsearch (optional but recommended)

2. **Start System**
   - `python api.py`

3. **Test Endpoints**
   - Use curl examples or Postman

4. **Integrate**
   - Use in your frontend/application
   - Call `/api/v2/auto/execute` with user prompt
   - Display results to user

5. **Customize**
   - Add more workflows to workflows.json
   - Modify execution logic as needed
   - Add domain-specific prompts

---

## 📞 Support

If something doesn't work:

1. **Check logs** - Look at console output for errors
2. **Verify config** - Ensure .env is set up correctly
3. **Test health** - Call `GET /api/v2/auto/health`
4. **Check dependencies** - Run `pip install -r requirements.txt`
5. **Review code** - Files: `workflow_auto_finder.py`, `auto_workflow_api.py`

---

## 🎉 That's It!

You now have a **complete, working system** where users can give prompts and automatically get the right workflows!

**Try it:**
```bash
curl -X POST http://localhost:5001/api/v2/auto/execute \
  -H "Content-Type: application/json" \
  -d '{"prompt": "File my Ohio taxes"}'
```

Done! 🚀
