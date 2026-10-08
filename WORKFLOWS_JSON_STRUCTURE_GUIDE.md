# workflows.json - Structure & Content Guide

## 📍 File Location

```
Your Project Root
│
├── backend/
│   ├── workflows.json  ← YOU ARE HERE
│   ├── api.py
│   ├── models.py
│   ├── elastic_client.py
│   └── ... other files
│
├── app/
├── agent-sdk/
└── ... other directories
```

---

## 📄 File Format: JSON

**File Type:** JSON (JavaScript Object Notation)

**Structure:** Single object containing array of workflows

```
workflows.json
└── {object}
    └── workflows: [array]
        ├── [0] workflow object
        ├── [1] workflow object
        ├── [2] workflow object
        └── ... (40+ workflows)
```

---

## 🏗️ Hierarchical Structure

```
File: workflows.json
│
└─ Root Object
   │
   └─ "workflows": Array [
      │
      ├─ [0] Workflow Object
      │      ├─ Basic Info
      │      │  ├─ workflow_id: string
      │      │  ├─ title: string
      │      │  ├─ task_type: string
      │      │  └─ description: string
      │      │
      │      ├─ Metadata
      │      │  ├─ state: string
      │      │  ├─ year: number
      │      │  ├─ rating: number
      │      │  ├─ usage_count: number
      │      │  ├─ tags: array
      │      │  └─ requirements: array
      │      │
      │      ├─ Pricing
      │      │  ├─ token_cost: number
      │      │  └─ execution_tokens: number
      │      │
      │      ├─ Content
      │      │  ├─ steps: array of steps
      │      │  ├─ edge_cases: array
      │      │  ├─ domain_knowledge: array
      │      │  └─ examples: array
      │      │
      ├─ [1] Workflow Object { ... }
      ├─ [2] Workflow Object { ... }
      │
      └─ [...] More workflows
```

---

## 💾 Raw File Example (First Workflow)

```json
{
  "workflows": [
    {
      "workflow_id": "ohio_w2_itemized_2024",
      "title": "Ohio 2024 IT-1040 (W2, Itemized, Married)",
      "task_type": "tax_filing",
      "state": "ohio",
      "year": 2024,
      "description": "Complete Ohio state income tax filing for W2 employees with itemized deductions filing married jointly. Handles local tax jurisdiction, Ohio-specific deductions, and credit calculations.",
      
      "token_cost": 200,
      "execution_tokens": 800,
      "rating": 4.8,
      "usage_count": 47,
      
      "tags": [
        "tax",
        "ohio",
        "w2",
        "itemized",
        "married"
      ],
      
      "requirements": [
        "W2 forms",
        "itemized deduction records",
        "local tax jurisdiction",
        "federal return"
      ],
      
      "steps": [
        {
          "step": 1,
          "thought": "Ohio requires local tax jurisdiction code - agents often miss this critical detail",
          "action": "web_search",
          "query": "Ohio local tax jurisdiction code for {user_city}",
          "extract": "jurisdiction_code",
          "validation": "Must be 4-digit code",
          "edge_case": "If city has multiple jurisdictions, use primary residence address"
        },
        {
          "step": 2,
          "thought": "Calculate Ohio AGI - differs from federal due to state-specific adjustments",
          "action": "calculate",
          "formula": "ohio_agi = federal_agi - state_pension_contributions - ohio_529_contributions",
          "ohio_specific": "Ohio does NOT have the $10k SALT cap that federal has. Can deduct full property tax.",
          "validation": "ohio_agi should be within 5% of federal_agi unless significant pension contributions"
        }
        // ... more steps
      ],
      
      "edge_cases": [
        {
          "scenario": "Taxpayer moved mid-year",
          "handling": "File part-year resident return, prorate income by days in Ohio",
          "form": "IT-1040 with part-year checkbox"
        }
        // ... more edge cases
      ],
      
      "domain_knowledge": [
        {
          "concept": "Ohio SALT Cap",
          "explanation": "Ohio does NOT have the $10k SALT cap that federal has. Can deduct full property tax.",
          "implication": "Ohio state return may have different deductions than federal"
        }
        // ... more domain knowledge
      ],
      
      "examples": [
        {
          "input": "W2 data for married couple in Columbus, OH with rental income and property tax",
          "output": "Calculated Ohio IT-1040 return with local Columbus CCA tax included",
          "notes": "Columbus has both city and school district taxes"
        }
        // ... more examples
      ]
    },
    
    // Second workflow...
    {
      "workflow_id": "another_workflow",
      // ...
    }
  ]
}
```

---

## 📊 Visual Breakdown of One Workflow

```
┌─ WORKFLOW OBJECT ────────────────────────────────────────────────┐
│                                                                   │
│  ┌─ IDENTIFICATION ─────────────────────────────────────────┐   │
│  │ workflow_id: "ohio_w2_itemized_2024"                     │   │
│  │ title: "Ohio 2024 IT-1040 (W2, Itemized, Married)"      │   │
│  │ task_type: "tax_filing"                                  │   │
│  │ description: "Complete Ohio state income tax filing..." │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─ FILTERING INFO ─────────────────────────────────────────┐   │
│  │ state: "ohio"                                            │   │
│  │ year: 2024                                               │   │
│  │ tags: ["tax", "ohio", "w2", "itemized", "married"]      │   │
│  │ requirements: ["W2 forms", "itemized deduction records"] │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─ PRICING ────────────────────────────────────────────────┐   │
│  │ token_cost: 200              ← Download cost (one-time) │   │
│  │ execution_tokens: 800        ← Execution cost (per run) │   │
│  │ rating: 4.8                  ← Quality (0-5)            │   │
│  │ usage_count: 47              ← Popularity              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─ STEPS (How to Solve) ───────────────────────────────────┐   │
│  │ [                                                        │   │
│  │   {                                                     │   │
│  │     step: 1,                                           │   │
│  │     thought: "Why this step matters",                  │   │
│  │     action: "web_search",                              │   │
│  │     query: "Ohio local tax jurisdiction code",         │   │
│  │     edge_case: "If city has multiple jurisdictions"   │   │
│  │   },                                                   │   │
│  │   {                                                     │   │
│  │     step: 2,                                           │   │
│  │     thought: "Calculate Ohio AGI...",                  │   │
│  │     action: "calculate",                               │   │
│  │     formula: "ohio_agi = federal_agi - ..."           │   │
│  │   },                                                   │   │
│  │   ... (10+ steps)                                      │   │
│  │ ]                                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─ EDGE CASES (Special Scenarios) ─────────────────────────┐   │
│  │ [                                                        │   │
│  │   {                                                     │   │
│  │     scenario: "Taxpayer moved mid-year",               │   │
│  │     handling: "File part-year resident return",        │   │
│  │     form: "IT-1040 with part-year checkbox"            │   │
│  │   },                                                   │   │
│  │   ... (more edge cases)                                │   │
│  │ ]                                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─ DOMAIN KNOWLEDGE (Key Concepts) ────────────────────────┐   │
│  │ [                                                        │   │
│  │   {                                                     │   │
│  │     concept: "Ohio SALT Cap",                           │   │
│  │     explanation: "Ohio has NO $10k cap on property tax" │   │
│  │   },                                                   │   │
│  │   ... (more knowledge)                                 │   │
│  │ ]                                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─ EXAMPLES (Sample Usage) ────────────────────────────────┐   │
│  │ [                                                        │   │
│  │   {                                                     │   │
│  │     input: "W2 data for married couple in Columbus",    │   │
│  │     output: "Calculated Ohio IT-1040 return",           │   │
│  │     notes: "Columbus has city and school taxes"         │   │
│  │   }                                                      │   │
│  │ ]                                                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 📈 Field Types Reference

| Field | Type | Example | Purpose |
|-------|------|---------|---------|
| workflow_id | String | "ohio_w2_itemized_2024" | Unique ID |
| title | String | "Ohio 2024 IT-1040..." | Display name |
| task_type | String | "tax_filing" | Category |
| description | String | "Complete Ohio..." | What it does |
| state | String | "ohio" | Geographic filter |
| year | Number | 2024 | Year filter |
| token_cost | Number | 200 | Download price |
| execution_tokens | Number | 800 | Execution price |
| rating | Float | 4.8 | Quality (0-5) |
| usage_count | Number | 47 | Popularity |
| tags | Array | ["tax", "ohio"] | Search tags |
| requirements | Array | ["W2 forms"] | Prerequisites |
| steps | Array | [{...}] | Instructions |
| edge_cases | Array | [{...}] | Special cases |
| domain_knowledge | Array | [{...}] | Key concepts |
| examples | Array | [{...}] | Sample usage |

---

## 🔍 How to Find Specific Information

### Find by workflow_id
```bash
jq '.workflows[] | select(.workflow_id == "ohio_w2_itemized_2024")' backend/workflows.json
```

### Get just the title
```bash
jq '.workflows[0].title' backend/workflows.json
```

### Get all step numbers
```bash
jq '.workflows[0].steps[].step' backend/workflows.json
```

### Get all edge case scenarios
```bash
jq '.workflows[0].edge_cases[].scenario' backend/workflows.json
```

### Get all domain knowledge concepts
```bash
jq '.workflows[0].domain_knowledge[].concept' backend/workflows.json
```

---

## 📊 Statistics About Current File

### Total Size
- **File size**: ~2-3 MB (uncompressed JSON)
- **Number of workflows**: 40-100+ (depending on what's been added)
- **Lines**: 2,000-5,000 lines

### Content Breakdown
```
workflows.json
├─ Basic identification: ~5 fields per workflow
├─ Metadata: ~6 fields per workflow
├─ Pricing: ~2 fields per workflow
├─ Steps: 8-15 steps per workflow
├─ Edge cases: 3-5 edge cases per workflow
├─ Domain knowledge: 3-5 concepts per workflow
└─ Examples: 1-3 examples per workflow
```

---

## 🔗 How workflows.json is Used

### 1. Loading (Setup)
```
workflows.json → Load → Validate → Parse
```

### 2. Indexing (Backend Startup)
```
workflows → Text Generation → JINA Embeddings → Elasticsearch
```

### 3. Searching (User Query)
```
User Query → Elasticsearch Search → Find Workflows → Return Results
```

### 4. Execution (Purchase)
```
Selected Workflow → Retrieve from File → Build DAG → Execute
```

---

## ✏️ Adding a New Workflow

### Template for New Workflow

Copy this and add to the workflows array:

```json
{
  "workflow_id": "unique_workflow_id",
  "title": "Human-Readable Title",
  "task_type": "tax_filing",
  "state": "your_state",
  "year": 2024,
  "description": "Detailed description of what this workflow does",
  
  "token_cost": 200,
  "execution_tokens": 800,
  "rating": 5.0,
  "usage_count": 0,
  
  "tags": ["tag1", "tag2", "tag3"],
  "requirements": ["requirement1", "requirement2"],
  
  "steps": [
    {
      "step": 1,
      "thought": "Why this step is important",
      "action": "web_search",
      "query": "What to search for",
      "validation": "How to verify the result"
    }
  ],
  
  "edge_cases": [
    {
      "scenario": "When X happens",
      "handling": "How to handle it",
      "form": "Which form to use"
    }
  ],
  
  "domain_knowledge": [
    {
      "concept": "Important concept",
      "explanation": "Why it matters"
    }
  ],
  
  "examples": [
    {
      "input": "Example input data",
      "output": "Expected output",
      "notes": "Any notes about this example"
    }
  ]
}
```

---

## 🛠️ Working with the File

### View in Text Editor
1. Open: `backend/workflows.json`
2. Editor suggestions:
   - VS Code (built-in JSON formatting)
   - Sublime Text (syntax highlighting)
   - Notepad++ (XML/JSON viewer)

### Validate JSON
```bash
# Check if valid JSON
python -m json.tool backend/workflows.json > /dev/null && echo "Valid JSON"

# Or using jq
jq . backend/workflows.json > /dev/null && echo "Valid JSON"
```

### Pretty Print
```bash
# Format nicely
jq . backend/workflows.json

# Save formatted version
jq . backend/workflows.json > workflows_formatted.json
```

### Count Items
```bash
# Total workflows
jq '.workflows | length' backend/workflows.json

# Total steps in first workflow
jq '.workflows[0].steps | length' backend/workflows.json
```

---

## 🔐 File Permissions

### Current Status
- **Readable**: Yes (everyone can read)
- **Writable**: Yes (can edit locally)
- **In Git**: Yes (tracked in version control)

### Make Changes Safely
```bash
# Always backup first
cp backend/workflows.json backend/workflows.json.bak

# Edit the file
vim backend/workflows.json  # or your editor

# Validate before using
jq . backend/workflows.json

# If error, restore backup
cp backend/workflows.json.bak backend/workflows.json
```

---

## 📱 Viewing on Different Platforms

### Windows
- Open: File Explorer → backend → workflows.json
- Right-click → Open with → Notepad/VSCode

### Mac
- Open: Finder → backend → workflows.json
- Double-click or right-click → Open with → TextEdit/VSCode

### Linux
```bash
cat backend/workflows.json
# or
less backend/workflows.json
# or
nano backend/workflows.json
```

---

## 📚 Complete Workflow Example (Full)

See actual example in the file:
- **Workflow ID**: ohio_w2_itemized_2024
- **Location**: `backend/workflows.json` lines 1-250+
- **Contains**: 10 detailed steps, 3 edge cases, 5 domain knowledge items

---

## ✅ Checklist: Understanding workflows.json

- [x] Know the file location: `backend/workflows.json`
- [x] Understand it's JSON format (key-value pairs)
- [x] Know it contains array of workflow objects
- [x] Can view it with: `cat`, `jq`, text editor
- [x] Understand basic fields: title, steps, pricing, etc.
- [x] Know how to search for specific workflows
- [x] Can add new workflows to the file
- [x] Can backup the file before editing
- [x] Understand how it's used in the system

---

## 🎯 Quick Start

```bash
# 1. View the file
cat backend/workflows.json | head -50

# 2. Count workflows
jq '.workflows | length' backend/workflows.json

# 3. List all workflow IDs
jq '.workflows[].workflow_id' backend/workflows.json

# 4. View first workflow
jq '.workflows[0]' backend/workflows.json | jq .

# 5. Search for specific workflow
jq '.workflows[] | select(.task_type == "tax_filing")' backend/workflows.json
```

That's it! You now know exactly where workflows are and how to use them.
