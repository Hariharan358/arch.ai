# ⚡ Quick Start - Developer Upload Page

## 🚀 Get Started in 30 Seconds

### Step 1: Run the App
```bash
npm run dev
```

### Step 2: Navigate
Open: `http://localhost:3000/developer/upload`

Or click **"Developer"** in the top navigation menu

### Step 3: Fill Out the Form
```
Title:          "My Invoice Processor"
Description:    "Extracts invoice data automatically"
Category:       "Extraction"
Tags:           "invoice", "automation"
Base Price:     100
Multiplier:     1.5
JSON:           [Paste valid workflow JSON]
```

### Step 4: Submit
Click **"🚀 Upload & Publish Workflow"**

### Step 5: Success!
See confirmation message. Workflow is now live.

---

## 📋 What You Need

### Workflow JSON
Minimum valid format:
```json
{
  "version": "1.0",
  "name": "My Workflow",
  "task_type": "extraction",
  "nodes": [{"id": "1", "type": "input"}],
  "edges": []
}
```

### Pricing
- Base Price: **10-500 tokens**
- Quality Multiplier: **1.0x-2.0x**
- Final Price: Auto-calculated

Example:
```
100 tokens × 1.5x = 150 tokens (final price)
ROI: ~350%
```

### Tags
- Minimum: **1 tag**
- Maximum: **10 tags**
- Format: **lowercase, no spaces**

---

## ✨ Features at a Glance

| Feature | Details |
|---------|---------|
| **Upload** | File upload or paste JSON |
| **Validation** | Real-time error checking |
| **Pricing** | Instant price calculation |
| **Preview** | Formatted JSON preview |
| **Tags** | Easy tag management |
| **Responsive** | Mobile/tablet/desktop |

---

## 🎯 Task Categories

Choose one when uploading:

- **Classification** - Classify documents, emails, etc.
- **Generation** - Generate content, summaries, etc.
- **Extraction** - Extract data, entities, etc.
- **Analysis** - Analyze data, provide insights
- **Transformation** - Transform data formats
- **Validation** - Validate data quality
- **Summarization** - Summarize content
- **Translation** - Translate languages

---

## 💡 Tips

### For Best Results
✓ Use clear, descriptive title  
✓ Write detailed description  
✓ Choose accurate category  
✓ Add relevant tags (5-7 is ideal)  
✓ Validate JSON before upload  
✓ Set competitive pricing  
✓ Test your workflow first  

### Pricing Tips
✓ Check similar workflows on marketplace  
✓ Start with standard multiplier (1.0-1.2x)  
✓ Increase if workflow is high-quality  
✓ Monitor performance  
✓ Adjust pricing as needed  

### Tag Tips
✓ Use lowercase only  
✓ Make tags specific  
✓ Include use case  
✓ Add industry/domain  
✓ Think like an agent searching  

---

## 📊 Real-Time Calculations

As you fill the form, see:
- ✓ Character count for description
- ✓ Tag count display
- ✓ Price calculation updates
- ✓ ROI percentage
- ✓ Validation feedback

---

## ✅ Form Validation

**Required Fields:**
- [ ] Workflow title
- [ ] Description
- [ ] Task category
- [ ] Valid workflow JSON
- [ ] At least 1 tag

**Automatic Checks:**
- Price range (10-500)
- Multiplier range (1.0-2.0)
- JSON format validity
- Tag format (lowercase)

---

## 🎓 Workflow JSON Template

Copy and modify this:

```json
{
  "version": "1.0",
  "name": "My Awesome Workflow",
  "description": "What it does",
  "task_type": "classification",
  "nodes": [
    {
      "id": "input",
      "type": "input",
      "label": "Input Data"
    },
    {
      "id": "process",
      "type": "processor",
      "label": "Process"
    },
    {
      "id": "output",
      "type": "output",
      "label": "Output"
    }
  ],
  "edges": [
    { "from": "input", "to": "process" },
    { "from": "process", "to": "output" }
  ],
  "metadata": {
    "avg_tokens": 1500,
    "execution_time": "2.5s",
    "success_rate": 0.98
  }
}
```

---

## 🔗 Navigation

### From Top Menu
```
Marketplace | SDK | Security | Docs | Dashboard | Visualization | Developer
                                                                      ↑ Click here
```

### Direct URL
```
http://localhost:3000/developer/upload
```

### In Code
```tsx
import Link from 'next/link'

export default function MyComponent() {
  return <Link href="/developer/upload">Upload Workflow</Link>
}
```

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Form won't submit | Check all required fields filled |
| JSON validation error | Copy JSON from template, check brackets |
| Price too low/high | Use 10-500 range, 1.0-2.0x multiplier |
| No tags | Add at least 1 tag, press Add button |
| File won't upload | Use .json or .yaml file format |

---

## ✅ Success Checklist

Before uploading:
- [ ] Title is clear and descriptive
- [ ] Description explains what workflow does
- [ ] Category is appropriate for workflow
- [ ] Tags are relevant (1-10 tags)
- [ ] Pricing is competitive (check marketplace)
- [ ] JSON is valid and well-formed
- [ ] JSON follows standard structure
- [ ] Workflow is tested and working

After uploading:
- [ ] See success confirmation
- [ ] Workflow gets ID (wf-xxxxx)
- [ ] Check marketplace for your workflow
- [ ] Monitor earnings and stats

---

## 📞 Support

### Documentation on Page
- Detailed guidelines (scroll down)
- Task categories explanation
- Pricing strategy guide
- Performance optimization tips
- API integration documentation

### Form Help
- Hover over fields for descriptions
- Helper text under each input
- Error messages guide you
- Price preview shows calculations
- JSON preview shows formatted output

---

## 🎊 Next Steps

1. **Upload Your First Workflow**
   - Go to `/developer/upload`
   - Fill out the form
   - Submit workflow
   - See it on marketplace

2. **Monitor Performance**
   - View usage statistics
   - Track earnings
   - See agent feedback
   - Check ratings/reviews

3. **Optimize & Update**
   - Adjust pricing if needed
   - Update workflow based on feedback
   - Add new versions
   - Market your workflow

4. **Scale Your Solutions**
   - Create more workflows
   - Build portfolio
   - Increase earnings
   - Become top developer

---

## 🚀 Ready?

**Go to:** `http://localhost:3000/developer/upload`

**Or click:** "Developer" in top navigation

**Upload your first workflow now!** 🎉

---

**Version:** 1.0  
**Status:** ✅ Production Ready  
**Updated:** 2026-12-18
