# 📋 Sample Workflow Examples - Complete Guide

This document contains **3 complete, production-ready workflow JSON examples** that you can use as templates for uploading to the arch.ai marketplace.

---

## 🔥 Workflow 1: Invoice Data Extractor

**Purpose:** Automatically extract invoice details from PDF/image documents

**Category:** Data Extraction  
**Task Type:** `data_extraction`  
**Base Price:** 150 tokens  
**Quality Multiplier:** 1.5x  
**Final Price:** 225 tokens  

### What It Does

Extracts invoice data including:
- Vendor name and ID
- Invoice number and date
- Due date
- Line items (description, quantity, unit price, total)
- Subtotal, tax, and total amount
- Currency and payment terms
- Confidence score for validation

### Processing Steps

1. **OCR Processing** - Convert document to text
2. **Text Cleaning** - Normalize and clean text
3. **Entity Extraction** - Extract key entities
4. **Data Validation** - Validate completeness
5. **Structured Output** - Return JSON

### JSON Template

```json
{
  "version": "1.0",
  "name": "Invoice Data Extractor",
  "description": "Automatically extracts invoice details including vendor name, invoice number, date, line items, and total amount from PDF or image documents using OCR and NLP.",
  "category": "extraction",
  "task_type": "data_extraction",
  "metadata": {
    "avg_tokens": 2500,
    "avg_execution_time": "3.2s",
    "success_rate": 0.97,
    "accuracy": "97%"
  },
  "nodes": [
    {
      "id": "input",
      "type": "input",
      "label": "Invoice Document",
      "config": {
        "file_types": ["pdf", "png", "jpg", "jpeg"],
        "max_size_mb": 50
      }
    },
    {
      "id": "ocr_processor",
      "type": "processor",
      "label": "OCR Processing",
      "processor": "ocr_engine",
      "config": {
        "model": "tesseract-5.0",
        "confidence_threshold": 0.85
      }
    },
    {
      "id": "entity_extractor",
      "type": "processor",
      "label": "Entity Extraction",
      "processor": "named_entity_recognizer",
      "config": {
        "entities": ["VENDOR_NAME", "INVOICE_NUMBER", "INVOICE_DATE", "TOTAL_AMOUNT"]
      }
    },
    {
      "id": "output",
      "type": "output",
      "label": "Structured Data",
      "config": {
        "format": "json",
        "schema": {
          "vendor_name": "string",
          "invoice_number": "string",
          "invoice_date": "date",
          "line_items": ["object"],
          "total_amount": "number"
        }
      }
    }
  ],
  "edges": [
    { "from": "input", "to": "ocr_processor" },
    { "from": "ocr_processor", "to": "entity_extractor" },
    { "from": "entity_extractor", "to": "output" }
  ]
}
```

### Sample Input

```json
{
  "file_path": "/uploads/invoice_2026_001.pdf",
  "file_type": "pdf"
}
```

### Sample Output

```json
{
  "vendor_name": "Acme Corporation",
  "invoice_number": "INV-2026-00512",
  "invoice_date": "2026-12-15",
  "due_date": "2026-12-29",
  "line_items": [
    {
      "description": "Professional Services",
      "quantity": 40,
      "unit_price": 150,
      "total": 6000
    }
  ],
  "total_amount": 9350,
  "currency": "USD",
  "confidence_score": 0.96
}
```

### Use Cases

- Accounts payable automation
- Invoice processing at scale
- Expense report generation
- Financial data extraction
- Audit trail creation

---

## 🎯 Workflow 2: Customer Sentiment Analyzer

**Purpose:** Analyze customer feedback and determine sentiment

**Category:** Classification  
**Task Type:** `sentiment_analysis`  
**Base Price:** 75 tokens  
**Quality Multiplier:** 1.8x  
**Final Price:** 135 tokens  

### What It Does

Analyzes customer text and provides:
- Sentiment classification (positive, negative, neutral, mixed)
- Confidence scores for each sentiment
- Key themes/topics identified
- Actionable insights and recommendations
- Priority levels for actions

### Processing Steps

1. **Text Preprocessing** - Clean and normalize
2. **Sentiment Classification** - Classify sentiment
3. **Theme Extraction** - Identify key topics
4. **Action Extraction** - Extract insights
5. **Results Output** - Return analysis

### JSON Template

```json
{
  "version": "1.0",
  "name": "Customer Sentiment Analyzer",
  "description": "Analyzes customer feedback, reviews, and support tickets to determine sentiment and extract key themes.",
  "category": "classification",
  "task_type": "sentiment_analysis",
  "metadata": {
    "avg_tokens": 1500,
    "avg_execution_time": "1.8s",
    "success_rate": 0.98,
    "accuracy": "98.5%"
  },
  "nodes": [
    {
      "id": "input",
      "type": "input",
      "label": "Customer Text",
      "config": {
        "max_length": 5000
      }
    },
    {
      "id": "sentiment_classifier",
      "type": "processor",
      "label": "Sentiment Classification",
      "processor": "sentiment_model",
      "config": {
        "model": "distilbert-sentiment-v3",
        "classes": ["positive", "negative", "neutral", "mixed"]
      }
    },
    {
      "id": "theme_extractor",
      "type": "processor",
      "label": "Theme Extraction",
      "processor": "topic_extractor",
      "config": {
        "topics": ["product_quality", "customer_service", "pricing", "delivery"]
      }
    },
    {
      "id": "output",
      "type": "output",
      "label": "Analysis Results",
      "config": {
        "format": "json"
      }
    }
  ],
  "edges": [
    { "from": "input", "to": "sentiment_classifier" },
    { "from": "sentiment_classifier", "to": "theme_extractor" },
    { "from": "theme_extractor", "to": "output" }
  ]
}
```

### Sample Input

```json
{
  "text": "The product quality is excellent and the customer service team was incredibly helpful! However, the shipping took longer than expected."
}
```

### Sample Output

```json
{
  "sentiment": {
    "label": "positive",
    "confidence": 0.94,
    "scores": {
      "positive": 0.94,
      "negative": 0.03,
      "neutral": 0.02,
      "mixed": 0.01
    }
  },
  "themes": [
    { "theme": "product_quality", "score": 0.98 },
    { "theme": "customer_service", "score": 0.96 },
    { "theme": "delivery", "score": 0.87 }
  ],
  "actions": [
    {
      "type": "praise",
      "text": "Excellent product quality and customer service",
      "priority": "high"
    },
    {
      "type": "improvement",
      "text": "Improve shipping speed",
      "priority": "medium"
    }
  ]
}
```

### Use Cases

- Customer feedback analysis
- Review monitoring
- Support ticket classification
- Brand sentiment tracking
- Customer satisfaction scoring
- Product improvement identification

---

## 📝 Workflow 3: Article & Content Summarizer

**Purpose:** Summarize long-form content into concise summaries

**Category:** Generation  
**Task Type:** `summarization`  
**Base Price:** 200 tokens  
**Quality Multiplier:** 1.6x  
**Final Price:** 320 tokens  

### What It Does

Generates summaries with:
- Abstractive summaries (coherent rewrite)
- Bullet-point key takeaways
- Identified entities and topics
- Compression ratio information
- Customizable summary length

### Processing Steps

1. **Content Parsing** - Extract main content
2. **Sentence Tokenization** - Break into sentences
3. **Importance Scoring** - Score by importance
4. **Summary Generation** - Create summary
5. **Key Points Extraction** - Extract bullet points
6. **Output** - Return results

### JSON Template

```json
{
  "version": "1.0",
  "name": "Article & Content Summarizer",
  "description": "Automatically summarizes long-form content into concise, key-point summaries.",
  "category": "generation",
  "task_type": "summarization",
  "metadata": {
    "avg_tokens": 3000,
    "avg_execution_time": "4.5s",
    "success_rate": 0.96,
    "accuracy": "96%"
  },
  "nodes": [
    {
      "id": "input",
      "type": "input",
      "label": "Content Input",
      "config": {
        "max_length": 20000,
        "min_length": 100
      }
    },
    {
      "id": "content_parser",
      "type": "processor",
      "label": "Content Parsing",
      "processor": "content_extractor",
      "config": {
        "remove_boilerplate": true,
        "extract_headings": true
      }
    },
    {
      "id": "importance_scorer",
      "type": "processor",
      "label": "Importance Scoring",
      "processor": "importance_ranker",
      "config": {
        "model": "tfidf-with-semantic"
      }
    },
    {
      "id": "summary_generator",
      "type": "processor",
      "label": "Summary Generation",
      "processor": "abstract_summarizer",
      "config": {
        "model": "bart-large-cnn",
        "summary_ratio": 0.3
      }
    },
    {
      "id": "output",
      "type": "output",
      "label": "Summary Output",
      "config": {
        "format": "json"
      }
    }
  ],
  "edges": [
    { "from": "input", "to": "content_parser" },
    { "from": "content_parser", "to": "importance_scorer" },
    { "from": "importance_scorer", "to": "summary_generator" },
    { "from": "summary_generator", "to": "output" }
  ]
}
```

### Sample Input

```json
{
  "content": "Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without explicit programming. Over the past decade, machine learning has revolutionized multiple industries from healthcare to finance..."
}
```

### Sample Output

```json
{
  "word_count": 196,
  "summary": "Machine learning, a subset of AI, has revolutionized industries like healthcare and finance. It encompasses supervised, unsupervised, and reinforcement learning while offering applications from disease detection to fraud prevention.",
  "summary_word_count": 42,
  "compression_ratio": 0.21,
  "key_points": [
    "Machine learning revolutionizes healthcare and finance",
    "Three main types: supervised, unsupervised, reinforcement",
    "Key challenges: data quality, interpretability, ethics"
  ],
  "topics": ["machine-learning", "ai", "technology", "applications"]
}
```

### Use Cases

- News aggregation and summarization
- Research paper summarization
- Document management
- Content curation
- Meeting note generation
- Report summarization

---

## 🏗️ Workflow Structure Guide

Every workflow JSON should include:

### Required Fields

```json
{
  "version": "1.0",                    // Version number
  "name": "Workflow Name",             // Display name
  "description": "What it does",       // Clear description
  "category": "extraction",            // Category (extraction, classification, generation, etc.)
  "task_type": "data_extraction",      // Task type
  "nodes": [],                         // Processing nodes
  "edges": []                          // Connections between nodes
}
```

### Node Types

**Input Node**
```json
{
  "id": "input",
  "type": "input",
  "label": "Input Data",
  "config": {
    "max_length": 5000
  }
}
```

**Processor Node**
```json
{
  "id": "processor_1",
  "type": "processor",
  "label": "Processing Step",
  "processor": "processor_type",
  "config": {
    "model": "model-name",
    "threshold": 0.8
  }
}
```

**Output Node**
```json
{
  "id": "output",
  "type": "output",
  "label": "Output Data",
  "config": {
    "format": "json",
    "schema": {
      "field_name": "data_type"
    }
  }
}
```

### Edges

Connect nodes in sequence:
```json
[
  { "from": "input", "to": "processor_1" },
  { "from": "processor_1", "to": "processor_2" },
  { "from": "processor_2", "to": "output" }
]
```

---

## 📊 Metadata Recommendations

Always include performance metrics:

```json
{
  "metadata": {
    "avg_tokens": 1500,              // Average tokens used per execution
    "avg_execution_time": "2.5s",    // Average execution time
    "success_rate": 0.97,            // Success rate (0-1)
    "total_executions": 15420,       // Total times executed
    "accuracy": "97%"                // Expected accuracy
  }
}
```

---

## 💰 Pricing Guide

For these workflows:

**Invoice Extractor:**
- Base: 150 tokens (complex, high-value output)
- Multiplier: 1.5x (quality content, proven accuracy)
- Final: 225 tokens

**Sentiment Analyzer:**
- Base: 75 tokens (fast, simple classification)
- Multiplier: 1.8x (high accuracy, valuable insights)
- Final: 135 tokens

**Content Summarizer:**
- Base: 200 tokens (complex, resource-intensive)
- Multiplier: 1.6x (high-quality outputs)
- Final: 320 tokens

---

## 🏷️ Tag Examples

**Invoice Extractor Tags:**
`invoice`, `extraction`, `ocr`, `document-processing`, `accounting`, `automation`, `finance`

**Sentiment Analyzer Tags:**
`sentiment`, `classification`, `nlp`, `customer-feedback`, `analytics`, `reviews`

**Content Summarizer Tags:**
`summarization`, `content`, `nlp`, `generation`, `text-analysis`

---

## ✅ Validation Checklist

Before uploading any workflow:

- [ ] Valid JSON format
- [ ] All required fields present
- [ ] Nodes have unique IDs
- [ ] Edges reference valid node IDs
- [ ] Metadata included with realistic values
- [ ] Sample input/output provided
- [ ] Description is clear and detailed
- [ ] Category and task_type match workflow purpose
- [ ] Pricing is competitive
- [ ] Tags are relevant and lowercase

---

## 🚀 How to Use These Examples

### Option 1: Copy and Customize

1. Copy the JSON for the workflow you want
2. Update the name and description
3. Modify nodes based on your implementation
4. Update metadata with your metrics
5. Add your sample input/output
6. Upload to marketplace

### Option 2: Use as Template

1. Use the structure as a template
2. Add your own processors and configurations
3. Connect nodes to match your workflow
4. Test thoroughly before uploading
5. Upload to marketplace

### Option 3: Combine Multiple Workflows

Create a composite workflow:
1. Take input from one workflow
2. Feed to another workflow
3. Combine outputs
4. Return results

---

## 📚 More Workflow Ideas

**Classification Workflows:**
- Email spam detection
- Document categorization
- Intent classification
- Toxic comment detection

**Extraction Workflows:**
- Resume parsing
- Contract clause extraction
- Entity extraction from text
- Table data extraction

**Generation Workflows:**
- Product description generation
- Email template generation
- Code generation from specs
- Report generation

**Transformation Workflows:**
- Data format conversion
- Language translation
- Code refactoring
- Data normalization

**Analysis Workflows:**
- Competitor analysis
- Market trend analysis
- Customer behavior analysis
- Financial analysis

---

## 🎓 Learning Resources

**JSON Structure:**
- Understand node connections
- Learn edge configuration
- Study metadata requirements
- Review pricing formulas

**Best Practices:**
- Always validate JSON before upload
- Provide realistic sample I/O
- Use clear field naming
- Document configuration options
- Test workflows thoroughly

**Performance Optimization:**
- Minimize token usage
- Optimize processing steps
- Cache common results
- Batch operations where possible

---

## 🔗 Ready to Upload?

Go to: `http://localhost:3000/developer/upload`

1. Copy a JSON workflow from this guide
2. Fill in the form fields
3. Paste the JSON in the workflow definition
4. Set your pricing
5. Add descriptive tags
6. Click "Upload & Publish"

**Your workflow is now live on the marketplace!** 🎉

---

## 📞 Support

For more examples or custom workflows:
- Check `SAMPLE_WORKFLOWS.json` for complete examples
- Review the documentation section in the upload page
- Contact support with specific use cases

---

**Happy workflow creation!** 🚀

