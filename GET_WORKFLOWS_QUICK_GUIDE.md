# Get Workflows File - QUICK GUIDE ⚡

## 🎯 TLDR - Direct Answer

**Where:** `backend/workflows.json`  
**Size:** 187 KB (about 40-100 workflows)  
**Format:** JSON  
**Access:** Direct file or API endpoints  

---

## 📍 File Location (Visual)

```
Your Project Root
│
└── backend/
    ├── workflows.json ← START HERE
    ├── api.py
    ├── models.py
    └── ... other Python files
```

---

## ⚡ Quick Access Methods

### 1️⃣ View in Text Editor
- Open: `backend/workflows.json`
- Use any text editor (VS Code, Sublime, Notepad++)

### 2️⃣ Command Line View
```bash
cat backend/workflows.json
```

### 3️⃣ Pretty Print
```bash
cat backend/workflows.json | jq .
```

### 4️⃣ Count Workflows
```bash
jq '.workflows | length' backend/workflows.json
```

### 5️⃣ List All IDs
```bash
jq '.workflows[].workflow_id' backend/workflows.json
```

### 6️⃣ Get First Workflow
```bash
jq '.workflows[0]' backend/workflows.json
```

---

## 🌐 Via API (if backend is running)

### Get All Workflows
```bash
curl http://localhost:5000/api/workflows
```

### Search Workflows
```bash
curl -X POST http://localhost:5000/api/search \
  -H "Content-Type: application/json" \
  -d '{"task_type": "tax_filing", "state": "ohio"}'
```

### Search & Get Pricing (Phase 1)
```bash
curl -X POST http://localhost:5000/api/estimate \
  -H "Content-Type: application/json" \
  -d '{
    "query": "File my Ohio taxes",
    "context": {"state": "ohio"},
    "top_k": 5
  }'
```

---

## 💾 What's Inside

### File Structure
```
workflows.json
└── Root Object
    └── workflows: [ array of workflow objects ]
        ├── ohio_w2_itemized_2024
        ├── federal_1040_w2
        ├── ohio_rita_local
        └── ... 40+ more
```

### Each Workflow Contains
```
{
  workflow_id: "unique_id",
  title: "Display title",
  task_type: "tax_filing",
  state: "ohio",
  year: 2024,
  
  // Pricing
  token_cost: 200,              // Download (once)
  execution_tokens: 800,        // Execution (per run)
  
  // How to solve
  steps: [ {...}, {...}, ... ],        // Instructions
  edge_cases: [ {...}, ... ],          // Special cases
  domain_knowledge: [ {...}, ... ],    // Key concepts
  
  // Quality/Discovery
  rating: 4.8,
  tags: ["tax", "ohio", "w2"]
}
```

---

## 📊 Current Workflows (Examples)

| ID | Title | Type | Cost | Rating |
|----|-------|------|------|--------|
| ohio_w2_itemized_2024 | Ohio 2024 IT-1040 (W2, Itemized) | tax_filing | 200+800 | 4.8 |
| ohio_w2_standard_2024 | Ohio 2024 IT-1040 (W2, Standard) | tax_filing | 200+800 | 4.7 |
| federal_1040_w2 | Federal 1040 (W2) | tax_filing | 250+900 | 4.9 |
| ohio_rita_local | Ohio Local RITA Tax | tax_filing | 150+300 | 4.5 |
| ... | ... | ... | ... | ... |

---

## 🚀 How to Use Workflows

### Step 1: View Available
```bash
jq '.workflows[].title' backend/workflows.json
```

### Step 2: Pick One
```bash
jq '.workflows[] | select(.workflow_id == "ohio_w2_itemized_2024")' backend/workflows.json
```

### Step 3: See Steps
```bash
jq '.workflows[0].steps' backend/workflows.json
```

### Step 4: Get via API
```bash
curl -X POST http://localhost:5000/api/estimate \
  -d '{"query": "File Ohio taxes", "context": {"state": "ohio"}}'
```

### Step 5: Execute
- Follow steps from workflow
- Fill in your data
- Get results

---

## 🔧 Common Commands

| What You Want | Command |
|---------------|---------|
| View file | `cat backend/workflows.json` |
| Count total | `jq '.workflows\|length' backend/workflows.json` |
| List IDs | `jq '.workflows[].workflow_id' backend/workflows.json` |
| Find by ID | `jq '.workflows[]\|select(.workflow_id=="ID")' backend/workflows.json` |
| Find by type | `jq '.workflows[]\|select(.task_type=="tax_filing")' backend/workflows.json` |
| Get step count | `jq '.workflows[0].steps\|length' backend/workflows.json` |
| Pretty print | `jq . backend/workflows.json` |
| Export | `jq '.workflows[0]' backend/workflows.json > workflow.json` |
| Validate | `jq . backend/workflows.json > /dev/null` |

---

## 📱 Python Usage

```python
import json

# Load workflows
with open('backend/workflows.json', 'r') as f:
    data = json.load(f)
    workflows = data['workflows']

# Count
print(f"Total workflows: {len(workflows)}")

# List IDs
for wf in workflows:
    print(f"- {wf['workflow_id']}: {wf['title']}")

# Find specific
target = next((w for w in workflows if w['workflow_id'] == 'ohio_w2_itemized_2024'), None)
if target:
    print(f"Found: {target['title']}")
    print(f"Steps: {len(target['steps'])}")
```

---

## 🌐 JavaScript Usage

```javascript
// Fetch and view
fetch('http://localhost:5000/api/workflows')
  .then(r => r.json())
  .then(data => {
    console.log(`Total: ${data.count}`);
    data.workflows.forEach(wf => {
      console.log(`${wf.workflow_id}: ${wf.title}`);
    });
  });
```

---

## ✅ Verification Checklist

- [ ] Can see `backend/workflows.json` exists
- [ ] Can open and read the JSON
- [ ] Can count total workflows
- [ ] Can find specific workflow by ID
- [ ] Can list all workflow IDs
- [ ] Can view steps in a workflow
- [ ] Can access via API (if backend running)
- [ ] Understand the structure

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| **File not found** | Check path: `backend/workflows.json` |
| **JSON parse error** | Validate: `jq . backend/workflows.json` |
| **Can't open file** | Use: `cat backend/workflows.json` or text editor |
| **No workflows showing** | Re-index: `python backend/setup_elastic.py` |
| **API returns 503** | Backend not running: `python backend/api.py` |

---

## 📋 File Stats

- **Location**: `backend/workflows.json`
- **Size**: 187 KB
- **Format**: JSON
- **Workflows**: 40-100+ (depending on what's added)
- **Lines**: ~2,000-5,000
- **Last Modified**: [Check local file]

---

## 🎯 Next Steps

1. **Open the file**: `cat backend/workflows.json | head`
2. **Count workflows**: `jq '.workflows|length' backend/workflows.json`
3. **Find a workflow**: `jq '.workflows[0]' backend/workflows.json`
4. **View the steps**: `jq '.workflows[0].steps' backend/workflows.json`
5. **Use in your app**: Call API endpoints or import JSON

---

## 📞 Quick Reference Card

```
FILE LOCATION:      backend/workflows.json
FILE SIZE:          187 KB
FILE FORMAT:        JSON
CONTAINS:           40-100+ workflows

BASIC COMMANDS:
─────────────────────────────────────────
View:               cat backend/workflows.json
Count:              jq '.workflows|length' backend/workflows.json
List IDs:           jq '.workflows[].workflow_id' backend/workflows.json
First workflow:     jq '.workflows[0]' backend/workflows.json
Find by ID:         jq '.workflows[]|select(.workflow_id=="ID")' ...
Pretty print:       jq . backend/workflows.json

API ENDPOINTS (if backend running):
─────────────────────────────────────────
List all:           GET /api/workflows
Search:             POST /api/search
Estimate:           POST /api/estimate
Purchase:           POST /api/buy

That's all you need to know! 🎉
```

---

**Got what you need? You can now:**
- ✅ Find workflows
- ✅ View workflow details
- ✅ Count and filter workflows
- ✅ Use via API
- ✅ Execute workflows

Ready to go! 🚀
