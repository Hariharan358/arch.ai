# 🔧 Troubleshooting Guide

## Quick Diagnostics

### Check if backend is running
```bash
curl http://localhost:5001/api/v2/auto/health
```

Should return:
```json
{"status":"healthy","service":"auto-workflow-api",...}
```

### Check if Python dependencies are installed
```bash
cd backend
pip freeze | grep -E "flask|anthropic|elasticsearch"
```

Should show:
- flask==3.0.0 (or later)
- anthropic==0.49.0 (or later)
- elasticsearch==8.12.0 (or later)

---

## Common Issues

### 1. "Module not found: workflow_auto_finder"

**Problem**: Python can't find the module

**Solutions**:
```bash
# Check file exists
ls backend/workflow_auto_finder.py

# Make sure you're in the right directory
cd backend
python -c "import workflow_auto_finder"

# If still failing, check PYTHONPATH
export PYTHONPATH="${PYTHONPATH}:$(pwd)"
```

---

### 2. "Elasticsearch connection failed"

**Problem**: Can't connect to Elasticsearch

**This is OK!** System runs fine without it using in-memory fallback.

**If you want to fix it:**
```bash
# Check your .env file
cat backend/.env | grep ELASTIC

# Verify credentials
- ELASTIC_CLOUD_ID format: My_deployment:dXMtY2VudHJhbDEuZ2NwLmNsb3VkLmVz...
- ELASTIC_API_KEY should be base64 encoded

# Test connection separately
python -c "
from elastic_client import ElasticClient
ec = ElasticClient(cloud_id='YOUR_CLOUD_ID', api_key='YOUR_KEY')
print(ec.health())
"
```

---

### 3. "Claude API key invalid"

**Problem**: `ANTHROPIC_API_KEY` is wrong or missing

**Solutions**:
```bash
# Get new key from https://console.anthropic.com/

# Update .env
nano backend/.env
# Edit: ANTHROPIC_API_KEY=sk-your-actual-key-here

# Test key
python -c "
from anthropic import Anthropic
client = Anthropic(api_key='YOUR_KEY')
print(client.models.list())
"

# Restart backend
python api.py
```

---

### 4. "No workflows found"

**Problem**: System returns empty workflow list

**Solutions**:
```bash
# Check workflows.json exists
ls -lh backend/workflows.json

# Verify file size (should be ~187 KB)
wc -c backend/workflows.json

# Check file is valid JSON
python -c "import json; json.load(open('backend/workflows.json'))"

# If error, fix the JSON file
python -m json.tool backend/workflows.json > /dev/null
```

---

### 5. "Port 5001 already in use"

**Problem**: Another process is using port 5001

**Solutions**:
```bash
# Find what's using the port
lsof -i :5001  # On Mac/Linux
netstat -ano | findstr :5001  # On Windows

# Kill the process
kill -9 <PID>  # On Mac/Linux

# Or use different port
python api.py --port 5002
# Then test: curl http://localhost:5002/api/v2/auto/health
```

---

### 6. "ImportError: cannot import name 'Workflow'"

**Problem**: Missing model class

**Solutions**:
```bash
# Check models.py exists
ls backend/models.py

# Check imports in workflow_auto_finder.py
head -30 backend/workflow_auto_finder.py

# Verify all required imports are installed
cd backend
pip install -r requirements.txt
```

---

### 7. "JSON encoding error in response"

**Problem**: Response has non-serializable objects

**This shouldn't happen** - but if it does:

```bash
# Check what's being returned
curl -X POST http://localhost:5001/api/v2/auto/find \
  -H "Content-Type: application/json" \
  -d '{"prompt": "test"}' 2>&1 | head -50

# If there's an error, check the backend logs for traceback
# Look for "TypeError" or "Object of type ... is not JSON serializable"
```

---

### 8. "Prompt validation failing"

**Problem**: All prompts are rejected as injection attempts

**Solutions**:
```bash
# Check prompt_security.py config
grep "strict_mode" backend/auto_workflow_api.py

# If strict_mode=True, change to False
# Around line 26:
# security_validator = PromptSecurityValidator(strict_mode=False)

# Restart backend
python api.py
```

---

## Testing Procedures

### Test 1: Backend Health
```bash
curl http://localhost:5001/api/v2/auto/health
# Expected: {"status":"healthy",...}
```

### Test 2: Basic Find
```bash
curl -X POST http://localhost:5001/api/v2/auto/find \
  -H "Content-Type: application/json" \
  -d '{"prompt": "simple test"}'
# Expected: {"success":true,"best_match":{...}}
```

### Test 3: Execution Plan
```bash
curl -X POST http://localhost:5001/api/v2/auto/execute \
  -H "Content-Type: application/json" \
  -d '{"prompt": "File my taxes"}'
# Expected: {"success":true,"workflow_id":"...",...}
```

### Test 4: List Workflows
```bash
curl http://localhost:5001/api/v2/auto/workflows
# Expected: {"success":true,"workflows":[...],"count":N}
```

### Test 5: Python Import
```bash
python -c "from workflow_auto_finder import WorkflowAutoFinder; print('✓ OK')"
# Expected: ✓ OK
```

---

## Debugging Tips

### Enable verbose logging
```bash
# Add to top of auto_workflow_api.py
import logging
logging.basicConfig(level=logging.DEBUG)

# Then run
python api.py
```

### Check individual services
```python
# Test JINA embeddings
from embedding_service import JinaEmbedder
embedder = JinaEmbedder(api_key='YOUR_KEY')
result = embedder.embed("test")
print(result)

# Test Claude
from claude_service import ClaudeService
service = ClaudeService()
result = service.chat("test message")
print(result)

# Test Elasticsearch
from elastic_client import ElasticClient
client = ElasticClient(cloud_id='YOUR_ID', api_key='YOUR_KEY')
print(client.health())
```

### Print full error traceback
In `auto_workflow_api.py`, each endpoint has:
```python
except Exception as e:
    print(f"ERROR in endpoint: {e}")
    traceback.print_exc()  # This prints the full traceback
    return jsonify({"error": str(e)}), 500
```

Check your console for the full traceback.

---

## Performance Issues

### Slow response times

**Check:**
```bash
# 1. Are dependencies running?
curl http://localhost:5001/health | jq .elasticsearch

# 2. Check network latency to Elasticsearch
time curl -s https://your-cloud.es.us-central1.gcp.cloud.es.io/

# 3. Profile the Python code
pip install py-spy
py-spy record -o profile.svg -- python api.py
# Make a request, then Ctrl+C
# Open profile.svg in browser
```

**Solutions:**
- Enable caching if available
- Use smaller `top_k` parameter
- Cache workflow searches
- Use connection pooling

---

## Memory Issues

### High memory usage

**Check:**
```bash
# Monitor memory
ps aux | grep python

# If using too much, could be:
# 1. Loading all workflows into memory
# 2. Large embedding vectors not being freed
# 3. Elasticsearch client holding connections
```

**Solutions:**
```python
# Add memory limits
import resource
resource.setrlimit(resource.RLIMIT_AS, (4*1024*1024*1024, -1))  # 4GB limit

# Use generators instead of lists
# Implement pagination for large results
```

---

## Production Checklist

Before deploying to production:

- [ ] All API keys configured
- [ ] Error handling tested
- [ ] Rate limiting configured
- [ ] Logging enabled
- [ ] Monitoring set up
- [ ] Backup plan for Elasticsearch down
- [ ] Load testing completed
- [ ] Security audit done
- [ ] Documentation deployed
- [ ] Team trained

---

## Getting Help

### For Quick Issues
1. Check this troubleshooting guide
2. Check the documentation
3. Check the code comments

### For Complex Issues
1. Enable debug logging (see "Debugging Tips")
2. Print intermediate values
3. Test individual services separately
4. Check dependencies version compatibility
5. Try with minimal test case

### Information to Gather
When reporting issues, include:
```
- Python version: python --version
- OS: uname -a
- Error message (full traceback)
- Steps to reproduce
- What you expected to happen
- What actually happened
```

---

## Still Stuck?

### Ultimate Reset
```bash
# 1. Stop the backend (Ctrl+C)

# 2. Clear cache and temp files
rm -rf backend/__pycache__
rm -rf backend/.pytest_cache

# 3. Reinstall dependencies
pip uninstall -r backend/requirements.txt -y
pip install -r backend/requirements.txt

# 4. Verify configuration
cat backend/.env | head -20

# 5. Start fresh
python backend/api.py
```

### Test with minimal example
```python
# test_minimal.py
from workflow_auto_finder import WorkflowAutoFinder

try:
    finder = WorkflowAutoFinder()
    print("✓ Initialization OK")
    
    result = finder.find_workflows("test")
    print("✓ Find workflows OK")
    print(result)
    
except Exception as e:
    print(f"✗ Error: {e}")
    import traceback
    traceback.print_exc()
```

Run it:
```bash
python test_minimal.py
```

---

## Common Error Messages

| Error | Cause | Fix |
|-------|-------|-----|
| `ModuleNotFoundError: No module named 'workflow_auto_finder'` | File not found | Check file location in `backend/` |
| `ConnectionError: Elasticsearch connection failed` | Network issue or bad credentials | Check `.env`, or it will use in-memory mode |
| `AuthenticationError: Invalid API key` | Wrong API key | Get new key from provider |
| `TypeError: Object of type X is not JSON serializable` | Non-JSON object in response | Add `sanitize_for_json_output()` |
| `RuntimeError: cannot schedule new futures after shutdown` | Async issue | Restart backend |
| `FileNotFoundError: workflows.json` | Missing workflows file | Create or restore from backup |

---

## 🎯 Quick Fix Links

- Missing dependencies → Run `pip install -r backend/requirements.txt`
- Wrong API keys → Update `.env` file
- Port already in use → Use different port or kill process
- Elasticsearch down → System works in fallback mode
- Syntax error → Check Python version (3.9+)
- Performance slow → Check network latency
- Memory high → Monitor with `ps aux`

---

## ✅ Verify Everything Works

Run this final check:
```bash
python -c "
from workflow_auto_finder import WorkflowAutoFinder
from auto_workflow_api import auto_workflow_bp
print('✓ Imports OK')

finder = WorkflowAutoFinder()
print('✓ Finder initialized')

# All systems go!
print('✓ System ready!')
"
```

If you see all ✓ marks, you're good to go!

