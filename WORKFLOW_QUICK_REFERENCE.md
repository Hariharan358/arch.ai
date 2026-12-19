# ⚡ Workflow JSON Quick Reference Card

## 🔥 Minimal Working Example

```json
{
  "version": "1.0",
  "name": "My Workflow",
  "description": "What it does",
  "category": "extraction",
  "task_type": "data_extraction",
  "nodes": [
    { "id": "input", "type": "input", "label": "Input" },
    { "id": "process", "type": "processor", "label": "Process", "processor": "my_processor" },
    { "id": "output", "type": "output", "label": "Output" }
  ],
  "edges": [
    { "from": "input", "to": "process" },
    { "from": "process", "to": "output" }
  ]
}
```

---

## 📋 Complete Example

```json
{
  "version": "1.0",
  "name": "Invoice Extractor",
  "description": "Extract invoice data from PDF documents",
  "category": "extraction",
  "task_type": "data_extraction",
  "metadata": {
    "avg_tokens": 2500,
    "avg_execution_time": "3.2s",
    "success_rate": 0.97,
    "accuracy": "97%"
  },
  "pricing": {
    "base_price": 150,
    "quality_multiplier": 1.5,
    "final_price": 225,
    "roi_percentage": 350
  },
  "tags": ["invoice", "extraction", "ocr", "automation"],
  "nodes": [
    {
      "id": "input",
      "type": "input",
      "label": "PDF Document",
      "config": {
        "file_types": ["pdf", "png", "jpg"],
        "max_size_mb": 50
      }
    },
    {
      "id": "ocr",
      "type": "processor",
      "label": "OCR Processing",
      "processor": "ocr_engine",
      "config": {
        "model": "tesseract-5.0",
        "confidence_threshold": 0.85
      }
    },
    {
      "id": "extraction",
      "type": "processor",
      "label": "Entity Extraction",
      "processor": "named_entity_recognizer",
      "config": {
        "entities": ["VENDOR", "INVOICE_NUMBER", "TOTAL"]
      }
    },
    {
      "id": "output",
      "type": "output",
      "label": "JSON Output",
      "config": {
        "format": "json",
        "schema": {
          "vendor_name": "string",
          "invoice_number": "string",
          "total_amount": "number"
        }
      }
    }
  ],
  "edges": [
    { "from": "input", "to": "ocr" },
    { "from": "ocr", "to": "extraction" },
    { "from": "extraction", "to": "output" }
  ],
  "sample_input": {
    "file_path": "/uploads/invoice.pdf"
  },
  "sample_output": {
    "vendor_name": "Acme Corp",
    "invoice_number": "INV-001",
    "total_amount": 9350
  }
}
```

---

## 📦 Available Categories

```
• extraction      - Extract data from documents/text
• classification  - Classify/categorize content
• generation      - Generate new content
• analysis        - Analyze and provide insights
• transformation  - Transform data formats
• validation      - Validate data quality
• summarization   - Summarize content
• translation     - Translate between languages
```

---

## 🔗 Node Types

| Type | Purpose | Example |
|------|---------|---------|
| **input** | Receive input data | File upload, text input |
| **processor** | Transform/process data | OCR, NLP model, extraction |
| **output** | Return results | JSON output, structured data |

---

## 🎯 Node Template

### Input Node
```json
{
  "id": "input",
  "type": "input",
  "label": "Input Data",
  "config": { "max_length": 5000 }
}
```

### Processor Node
```json
{
  "id": "my_processor",
  "type": "processor",
  "label": "Processing Step",
  "processor": "processor_type",
  "config": {
    "model": "model-name",
    "threshold": 0.8
  }
}
```

### Output Node
```json
{
  "id": "output",
  "type": "output",
  "label": "Output Data",
  "config": {
    "format": "json",
    "schema": { "field": "type" }
  }
}
```

---

## 📊 Metadata Template

```json
{
  "metadata": {
    "avg_tokens": 1500,
    "avg_execution_time": "2.5s",
    "success_rate": 0.97,
    "total_executions": 15420,
    "accuracy": "97%"
  }
}
```

---

## 💰 Pricing Formula

```
Final Price = Base Price × Quality Multiplier

Examples:
  50 × 1.0 = 50 tokens
  100 × 1.5 = 150 tokens
  150 × 2.0 = 300 tokens

Base Price Range: 10-500 tokens
Quality Multiplier Range: 1.0-2.0x
```

---

## 🏷️ Tags Format

```
• Lowercase only
• Separated by commas or array
• 1-10 tags maximum
• Specific to workflow type
• Include use case/domain

Examples:
  ["invoice", "extraction", "ocr", "accounting"]
  ["sentiment", "nlp", "customer-feedback"]
  ["summarization", "content", "text-analysis"]
```

---

## 📝 Field Reference

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| version | string | Yes | Use "1.0" |
| name | string | Yes | Workflow title |
| description | string | Yes | What it does |
| category | string | Yes | Classification |
| task_type | string | Yes | Specific task |
| nodes | array | Yes | Processing nodes |
| edges | array | Yes | Node connections |
| metadata | object | No | Performance metrics |
| pricing | object | No | Price info |
| tags | array | No | Search tags |
| sample_input | object | No | Example input |
| sample_output | object | No | Example output |

---

## ✅ Validation Checklist

- [ ] Valid JSON (no syntax errors)
- [ ] `version` field present
- [ ] `name` is descriptive
- [ ] `description` explains workflow
- [ ] Valid `category` selected
- [ ] `nodes` array not empty
- [ ] All nodes have unique `id`
- [ ] `edges` reference valid node IDs
- [ ] Input node `type: "input"`
- [ ] Output node `type: "output"`
- [ ] Processor nodes have `processor` field
- [ ] No circular edges
- [ ] Metadata has realistic values
- [ ] Tags are lowercase
- [ ] Sample I/O provided
- [ ] Pricing makes sense (10-500 base)

---

## 🚀 3-Step Upload Process

### Step 1: Create JSON
```json
{
  "version": "1.0",
  "name": "My Workflow",
  "description": "Description",
  "category": "extraction",
  "task_type": "data_extraction",
  "nodes": [...],
  "edges": [...]
}
```

### Step 2: Fill Form
- Title: "My Workflow"
- Description: "What it does"
- Category: "Extraction"
- Tags: "tag1", "tag2"
- Base Price: 100
- Multiplier: 1.5
- Paste JSON

### Step 3: Submit
- Click "Upload & Publish"
- Get workflow ID
- Live on marketplace!

---

## 🎓 Real-World Examples

### Example 1: Invoice Processor
```json
{
  "name": "Invoice Extractor",
  "category": "extraction",
  "task_type": "data_extraction",
  "nodes": [
    {"id": "input", "type": "input", "label": "PDF"},
    {"id": "ocr", "type": "processor", "label": "OCR", "processor": "ocr_engine"},
    {"id": "extract", "type": "processor", "label": "Extract", "processor": "ner"},
    {"id": "output", "type": "output", "label": "JSON"}
  ],
  "edges": [
    {"from": "input", "to": "ocr"},
    {"from": "ocr", "to": "extract"},
    {"from": "extract", "to": "output"}
  ]
}
```

### Example 2: Sentiment Analyzer
```json
{
  "name": "Sentiment Analyzer",
  "category": "classification",
  "task_type": "sentiment_analysis",
  "nodes": [
    {"id": "input", "type": "input", "label": "Text"},
    {"id": "sentiment", "type": "processor", "label": "Sentiment", "processor": "sentiment_model"},
    {"id": "themes", "type": "processor", "label": "Themes", "processor": "topic_extractor"},
    {"id": "output", "type": "output", "label": "Results"}
  ],
  "edges": [
    {"from": "input", "to": "sentiment"},
    {"from": "sentiment", "to": "themes"},
    {"from": "themes", "to": "output"}
  ]
}
```

### Example 3: Content Summarizer
```json
{
  "name": "Content Summarizer",
  "category": "generation",
  "task_type": "summarization",
  "nodes": [
    {"id": "input", "type": "input", "label": "Article"},
    {"id": "parse", "type": "processor", "label": "Parse", "processor": "content_extractor"},
    {"id": "summarize", "type": "processor", "label": "Summarize", "processor": "summarizer"},
    {"id": "output", "type": "output", "label": "Summary"}
  ],
  "edges": [
    {"from": "input", "to": "parse"},
    {"from": "parse", "to": "summarize"},
    {"from": "summarize", "to": "output"}
  ]
}
```

---

## 💡 Pro Tips

✅ **Keep it simple** - Start with 3-5 nodes  
✅ **Linear flow** - Connect nodes in sequence  
✅ **Clear labels** - Descriptive node labels  
✅ **Realistic metrics** - Use actual performance data  
✅ **Good tags** - Help agents find your workflow  
✅ **Competitive pricing** - Research similar workflows  
✅ **Test first** - Verify workflow works before upload  
✅ **Sample I/O** - Provide realistic examples  

---

## 🆘 Common Mistakes

❌ Invalid JSON syntax (missing brackets, quotes)  
❌ Circular edges (workflow never ends)  
❌ Orphaned nodes (not connected to flow)  
❌ Invalid node IDs in edges  
❌ No input or output node  
❌ Empty nodes array  
❌ Invalid category name  
❌ Price outside 10-500 range  

---

## 📚 More Resources

**Full Examples:**
- See `SAMPLE_WORKFLOWS.json` for complete workflows

**Detailed Guide:**
- See `WORKFLOW_EXAMPLES_GUIDE.md` for comprehensive guide

**Upload Page:**
- Go to `/developer/upload` to submit

---

## 🎯 Next Steps

1. **Choose workflow type** (extraction, classification, generation, etc.)
2. **Copy template** from this quick reference
3. **Customize for your workflow**
4. **Test JSON** (paste in validator)
5. **Go to upload page** at `/developer/upload`
6. **Fill form** and paste JSON
7. **Set pricing** (base + multiplier)
8. **Add tags** (1-10)
9. **Submit** and go live!

---

**Ready to upload?** 🚀

Go to: `http://localhost:3000/developer/upload`

