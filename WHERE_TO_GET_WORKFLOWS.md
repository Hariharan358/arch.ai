# Where to Get Workflow Files - Complete Guide

## 🎯 Quick Answer

**Workflow files are located at:** `backend/workflows.json`

This is a **JSON file** that contains all available workflows in the marketplace.

---

## 📁 File Location & Structure

### Primary Location
```
Project Root
└── backend/
    └── workflows.json  ← ALL WORKFLOWS HERE
```

### Access Method

**Path (from project root):**
```
./backend/workflows.json
```

**Path (from backend directory):**
```
./workflows.json
```

---

## 📥 How to Get Workflow Files

### Method 1: Direct File Access

**Using File Explorer (GUI):**
```
1. Open project folder
2. Navigate to: backend/
3. Find: workflows.json
4. Right-click → Open With → Text Editor
```

**Using Terminal/Command Line:**
```bash
# View file contents
cat backend/workflows.json

# View with pretty formatting
cat backend/workflows.json | jq .

# View first workflow only
jq '.workflows[0]' backend/workflows.json

# Count total workflows
jq '.workflows | length' backend/workflows.json
```

**Using Python:**
```python
import json

# Load all workflows
with open('backend/workflows.json', 'r') as f:
    data = json.load(f)
    workflows = data['workflows']
    
print(f"Total workflows: {len(workflows)}")

# List workflow IDs
for workflow in workflows:
    print(f"- {workflow['workflow_id']}: {workflow['title']}")
```

---

### Method 2: API Endpoints

Get workflows through REST API (requires running backend):

**Endpoint:** `GET /api/workflows`

```bash
curl http://localhost:5000/api/workflows
```

**Response:**
```json
{
  "workflows": [
    {
      "workflow_id": "ohio_w2_itemized_2024",
      "title": "Ohio 2024 IT-1040 (W2, Itemized, Married)",
      "task_type": "tax_filing",
      "description": "Complete Ohio state income tax filing...",
      "download_cost": 200,
      "execution_cost": 800,
      "rating": 4.8,
      "usage_count": 47,
      "tags": ["tax", "ohio", "w2", "itemized"],
      ...
    }
  ],
  "count": 42
}
```

**Python:**
```python
import requests

response = requests.get('http://localhost:5000/api/workflows')
workflows = response.json()['workflows']

for wf in workflows[:5]:  # First 5
    print(f"{wf['workflow_id']}: {wf['title']}")
```

**JavaScript:**
```javascript
fetch('http://localhost:5000/api/workflows')
  .then(r => r.json())
  .then(data => {
    data.workflows.forEach(wf => {
      console.log(`${wf.workflow_id}: ${wf.title}`);
    });
  });
```

---

### Method 3: Search API

**Search for specific workflows:**

**Endpoint:** `POST /api/search`

```bash
curl -X POST http://localhost:5000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "task_type": "tax_filing",
    "state": "ohio"
  }'
```

**Python:**
```python
import requests

query = {
    "task_type": "tax_filing",
    "state": "ohio"
}

response = requests.post('http://localhost:5000/api/search', json=query)
results = response.json()['results']

for wf in results:
    print(f"{wf['workflow_id']}: {wf['title']}")
```

---

## 📊 What's Inside workflows.json

### File Structure

```json
{
  "workflows": [
    // Workflow 1
    {
      "workflow_id": "unique_id_1",
      "title": "Workflow Title",
      "task_type": "tax_filing",
      "description": "What this workflow does",
      "download_cost": 200,
      "execution_tokens": 800,
      "steps": [ /* ... */ ],
      "edge_cases": [ /* ... */ ],
      "domain_knowledge": [ /* ... */ ]
    },
    // Workflow 2
    {
      "workflow_id": "unique_id_2",
      // ...
    },
    // ... more workflows
  ]
}
```

### Current Workflows Available

As of now, the system has workflows including:

1. **ohio_w2_itemized_2024**
   - Title: Ohio 2024 IT-1040 (W2, Itemized, Married)
   - Type: tax_filing
   - Cost: 200 download + 800 execution tokens
   - Rating: 4.8/5.0

2. **ohio_standard_2024**
   - Title: Ohio 2024 IT-1040 (W2, Standard, Single)
   - Type: tax_filing
   - Cost: Similar

3. **Other workflows** (federal, local, other states)
   - Various task types and states

---

## 🔍 How to View Individual Workflows

### View Specific Workflow

**Using jq (command line):**
```bash
# Get workflow by ID
jq '.workflows[] | select(.workflow_id == "ohio_w2_itemized_2024")' backend/workflows.json

# Pretty print
jq '.workflows[] | select(.workflow_id == "ohio_w2_itemized_2024")' backend/workflows.json | jq .
```

**Using Python:**
```python
import json

with open('backend/workflows.json', 'r') as f:
    data = json.load(f)

# Find specific workflow
workflow_id = "ohio_w2_itemized_2024"
workflow = next((w for w in data['workflows'] if w['workflow_id'] == workflow_id), None)

if workflow:
    print(f"Title: {workflow['title']}")
    print(f"Task Type: {workflow['task_type']}")
    print(f"Steps: {len(workflow['steps'])}")
    print(f"Rating: {workflow['rating']}/5.0")
```

**Using API:**
```bash
curl http://localhost:5000/api/workflows | jq '.workflows[] | select(.workflow_id == "ohio_w2_itemized_2024")'
```

---

## 📥 Downloading/Exporting Workflows

### Export as Separate Files

**All workflows to separate files:**
```bash
# Using jq
jq -r '.workflows[] | @json' backend/workflows.json | while read line; do
  id=$(echo "$line" | jq -r '.workflow_id')
  echo "$line" | jq . > "$id.json"
done
```

**Single workflow:**
```bash
jq '.workflows[] | select(.workflow_id == "ohio_w2_itemized_2024")' backend/workflows.json > ohio_workflow.json
```

**Python:**
```python
import json

with open('backend/workflows.json', 'r') as f:
    data = json.load(f)

# Export single workflow
workflow = data['workflows'][0]  # First workflow

with open(f"{workflow['workflow_id']}.json", 'w') as f:
    json.dump(workflow, f, indent=2)

print(f"Exported: {workflow['workflow_id']}.json")
```

---

## 🗂️ Workflow File Properties

### Essential Fields

```json
{
  "workflow_id": "unique_identifier",
  "title": "Human-readable title",
  "task_type": "tax_filing | travel_planning | data_parsing | etc.",
  "description": "What this workflow does",
  "state": "ohio",
  "year": 2024,
  "download_cost": 200,
  "execution_tokens": 800,
  "rating": 4.8,
  "usage_count": 47,
  "tags": ["tag1", "tag2"],
  "requirements": ["requirement1", "requirement2"]
}
```

### Workflow Steps

```json
"steps": [
  {
    "step": 1,
    "thought": "Why this step matters",
    "action": "web_search | calculate | compare | etc.",
    "query": "Search query or formula",
    "edge_case": "Special scenario",
    "validation": "How to verify"
  },
  // ... more steps
]
```

### Edge Cases

```json
"edge_cases": [
  {
    "scenario": "When X happens",
    "handling": "How to handle it",
    "form": "Which form to use"
  }
]
```

### Domain Knowledge

```json
"domain_knowledge": [
  {
    "concept": "Important concept",
    "explanation": "Why it matters"
  }
]
```

---

## 💾 Copying/Backing Up Workflows

### Make a Backup

```bash
# Copy entire file
cp backend/workflows.json backend/workflows.json.backup

# Copy with timestamp
cp backend/workflows.json "backend/workflows_$(date +%Y%m%d_%H%M%S).json"
```

**Python:**
```python
import shutil
import datetime

source = 'backend/workflows.json'
timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
backup = f'backend/workflows_backup_{timestamp}.json'

shutil.copy(source, backup)
print(f"Backup created: {backup}")
```

---

## 🔄 Updating/Adding Workflows

### Edit workflows.json

**Option 1: Manual Edit**
1. Open `backend/workflows.json` in text editor
2. Add/modify workflow JSON
3. Save file
4. Run: `python backend/setup_elastic.py` (to re-index)

**Option 2: Programmatically**

```python
import json

# Load existing workflows
with open('backend/workflows.json', 'r') as f:
    data = json.load(f)

# Add new workflow
new_workflow = {
    "workflow_id": "my_new_workflow",
    "title": "My New Workflow",
    "task_type": "general",
    "description": "What it does",
    "download_cost": 100,
    "execution_tokens": 500,
    "steps": [ /* ... */ ]
}

data['workflows'].append(new_workflow)

# Save back
with open('backend/workflows.json', 'w') as f:
    json.dump(data, f, indent=2)

print("Workflow added and saved!")
```

**Option 3: API Upload**

```bash
curl -X POST http://localhost:5000/api/workflows \
  -H "Content-Type: application/json" \
  -d @new_workflow.json
```

---

## 🔐 Understanding File Permissions

### Check File Permissions

```bash
# View permissions
ls -l backend/workflows.json

# Make readable/writable
chmod 644 backend/workflows.json

# Make readable only
chmod 444 backend/workflows.json
```

---

## 📊 Statistics About workflow.json

### File Size

```bash
# Show file size
ls -lh backend/workflows.json

# Count lines
wc -l backend/workflows.json
```

**Typical sizes:**
- File size: 500KB - 2MB (depends on number of workflows)
- Number of workflows: 40-100+
- Lines per file: 2,000-5,000

### Workflow Count

```bash
# Count total workflows
jq '.workflows | length' backend/workflows.json

# Count by type
jq '.workflows | group_by(.task_type) | map({type: .[0].task_type, count: length})' backend/workflows.json

# Count by state
jq '.workflows | group_by(.state) | map({state: .[0].state, count: length})' backend/workflows.json
```

---

## 🚀 Using Workflows

### Step 1: Get the Workflow File
```bash
cat backend/workflows.json | jq .
```

### Step 2: Choose a Workflow
```bash
# Get available workflow IDs
jq '.workflows[].workflow_id' backend/workflows.json
```

### Step 3: Search via API
```bash
curl -X POST http://localhost:5000/api/estimate \
  -H "Content-Type: application/json" \
  -d '{
    "query": "File my Ohio taxes",
    "context": {"state": "ohio", "year": 2024},
    "top_k": 5
  }'
```

### Step 4: Get Execution Plan
```bash
curl -X POST http://localhost:5000/api/buy \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "sess_123",
    "solution_id": "sol_1",
    "user_id": "user_123"
  }'
```

---

## 📋 Quick Reference: Getting Workflows

| Method | Command | Output |
|--------|---------|--------|
| **File** | `cat backend/workflows.json` | Full JSON |
| **Count** | `jq '.workflows\|length' backend/workflows.json` | Number |
| **IDs** | `jq '.workflows[].workflow_id' backend/workflows.json` | List of IDs |
| **Pretty** | `jq . backend/workflows.json` | Formatted JSON |
| **Search** | `jq '.workflows[] \| select(.task_type=="tax_filing")' backend/workflows.json` | Filtered |
| **API List** | `curl http://localhost:5000/api/workflows` | Via REST |
| **API Search** | `curl -X POST http://localhost:5000/api/search ...` | Filtered via REST |

---

## 🐛 Troubleshooting

### Can't Find workflows.json

**Problem:** "File not found"

**Solution:**
```bash
# Make sure you're in project root
pwd

# Check if file exists
ls backend/workflows.json

# If not, check directory structure
ls -la backend/
```

### Invalid JSON Format

**Problem:** "JSON parse error"

**Solution:**
```bash
# Validate JSON
jq . backend/workflows.json

# If error shown, fix the syntax
# or restore from backup
cp backend/workflows.json.backup backend/workflows.json
```

### Workflows Not Indexed

**Problem:** "Can't find workflows when searching"

**Solution:**
```bash
# Re-index workflows
python backend/setup_elastic.py

# Or in Python:
from backend.query_decomposer import RecursiveQueryDecomposer
decomposer = RecursiveQueryDecomposer()
decomposer.load_and_index_workflows('backend/workflows.json')
```

---

## 📚 Next Steps

1. **View the file:** `cat backend/workflows.json | jq .`
2. **Pick a workflow:** `jq '.workflows[0]' backend/workflows.json`
3. **Search via API:** Use `/api/estimate` endpoint
4. **Get execution plan:** Use `/api/buy` endpoint
5. **Execute the plan:** Follow the steps in the workflow

---

## Summary

| Question | Answer |
|----------|--------|
| **Where are workflows?** | `backend/workflows.json` |
| **How to view them?** | `cat` command or text editor |
| **How to count?** | `jq '.workflows\|length'` |
| **How to search?** | API `/api/search` endpoint |
| **How to get plan?** | API `/api/estimate` then `/api/buy` |
| **How to download?** | Copy file or export via API |
| **How to add new?** | Edit JSON or POST to API |

The workflow file is your library of pre-made solutions. Use it to solve tasks efficiently!
