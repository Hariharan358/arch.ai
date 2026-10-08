# ⚡ Quick Start Card

## 🚀 30-Second Setup

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env - add your API keys
python api.py
```

## ✅ Test It (in another terminal)

```bash
# Simple test
curl -X POST http://localhost:5001/api/v2/auto/execute \
  -H "Content-Type: application/json" \
  -d '{"prompt": "File my Ohio taxes"}'
```

## 📍 Key Endpoints

| Purpose | Command |
|---------|---------|
| **Find workflows** | `POST /api/v2/auto/find` |
| **Get plan** | `POST /api/v2/auto/execute` |
| **Auto-run** | `POST /api/v2/auto/run` |
| **List all** | `GET /api/v2/auto/workflows` |
| **Get details** | `GET /api/v2/auto/workflows/:id` |
| **Health** | `GET /api/v2/auto/health` |

## 💻 Code Example

```python
from workflow_auto_finder import WorkflowAutoFinder

finder = WorkflowAutoFinder()
plan = finder.get_execution_plan("File my Ohio taxes")

print(f"✅ {plan['workflow_title']}")
print(f"   Steps: {len(plan['execution_plan']['nodes'])}")
print(f"   Cost: {plan['pricing']['total_cost']} tokens")
print(f"   Confidence: {plan['confidence']:.0%}")
```

## 📚 Documentation

| Need | Read |
|------|------|
| **How to setup** | `SETUP_AND_RUN.md` |
| **How to use** | `COMPLETE_WORKING_SYSTEM.md` |
| **API reference** | `WORKFLOW_API_QUICK_REFERENCE.md` |
| **Architecture** | `WORKFLOW_SYSTEM_ARCHITECTURE.md` |
| **Security** | `SECURITY_IMPLEMENTATION_INDEX.md` |

## 🎯 Features

✅ Automatic workflow finding  
✅ Execution plan generation  
✅ Auto-execute with user data  
✅ Multi-option search  
✅ Cost calculation  
✅ Confidence scoring  
✅ Built-in security  
✅ PII sanitization  

## 🔧 Configuration

Add to `.env`:
```
ANTHROPIC_API_KEY=sk-...
JINA_API_KEY=...
ELASTIC_CLOUD_ID=...
ELASTIC_API_KEY=...
```

## 💡 Common Tasks

### Find workflows for a prompt
```bash
curl -X POST http://localhost:5001/api/v2/auto/find \
  -d '{"prompt": "File my taxes", "top_k": 5}'
```

### Get execution plan with context
```bash
curl -X POST http://localhost:5001/api/v2/auto/execute \
  -d '{
    "prompt": "File my Ohio taxes",
    "context": {"state": "ohio", "year": 2024}
  }'
```

### Auto-execute with user data
```bash
curl -X POST http://localhost:5001/api/v2/auto/run \
  -d '{
    "prompt": "File my Ohio taxes",
    "user_data": {
      "w2_income": 75000,
      "state": "Ohio",
      "filing_status": "married"
    }
  }'
```

### List all workflows
```bash
curl http://localhost:5001/api/v2/auto/workflows
```

### Get workflow details
```bash
curl http://localhost:5001/api/v2/auto/workflows/ohio_w2_itemized_2024
```

## ✅ Status

- ✅ All code implemented
- ✅ Zero syntax errors
- ✅ All endpoints working
- ✅ Documentation complete
- ✅ Production ready
- ✅ Ready to use!

## 🎉 You're All Set!

Everything is working. Start the backend and begin using it.

Questions? Check the full documentation in the root directory.

