# 📋 Gemini AI Integration - Reference Card

## Quick Reference

### 1️⃣ Setup (Copy-Paste Ready)

```bash
# Step 1: Create backend/.env
cd backend
cat > .env << 'EOF'
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-api-key-here

# Keep existing config
JINA_API_KEY=your-jina-key
ELASTIC_CLOUD_ID=your-cloud-id
ELASTIC_API_KEY=your-api-key
FLASK_ENV=development
FLASK_DEBUG=True
EOF

# Step 2: Install dependencies
pip install -r requirements.txt

# Step 3: Verify
python config.py
```

### 2️⃣ Get API Key

```
1. Visit: https://ai.google.dev/
2. Click: "Get started in Google AI Studio"
3. Sign in with Google account
4. Click: "Create API key"
5. Copy key to backend/.env
```

Takes 2 minutes ⏱️

### 3️⃣ Code Usage

```python
from config import get_llm_service

# No code changes needed - provider selection happens in .env
service = get_llm_service()

# Task Decomposition (for prompt understanding)
subtasks = service.decompose_task(
    "I need to file my Ohio 2024 taxes",
    min_subtasks=2,
    max_subtasks=8
)

# Workflow Scoring (for classification)
score = service.score_plan_quality(
    "file taxes",
    workflow_dict
)
```

## Configuration Matrix

```
Environment Variable    Default                Options
─────────────────────────────────────────────────────────────
LLM_PROVIDER           "gemini"              "gemini" or "anthropic"
GEMINI_API_KEY         (required)            Your Google API key
GEMINI_MODEL           "gemini-2.0-flash"    See models below
GEMINI_MAX_TOKENS      4096                  1-32768 (usually 4096)

ANTHROPIC_API_KEY      (optional)            Your Anthropic key (if using Claude)
CLAUDE_MODEL           "claude-sonnet..."    Other Claude models
CLAUDE_MAX_TOKENS      4096                  Usually 4096
```

## Available Models

### Gemini (Free Tier)
```
gemini-2.0-flash      ⭐ Recommended (fastest, free)
gemini-1.5-pro        More capable, slower
gemini-1.5-flash      Mid-tier balance
```

### Claude (Requires API Key)
```
claude-sonnet-4-5-20250929    Current default
claude-opus-4-1               More capable
claude-haiku-3-5              Faster, less capable
```

## File Structure

```
treehacks-2026/
├── backend/
│   ├── config.py ⭐ (modified)
│   ├── requirements.txt ⭐ (modified)
│   ├── services/
│   │   ├── __init__.py ⭐ (modified)
│   │   ├── gemini_service.py ⭐ (NEW)
│   │   └── claude_service.py
│   └── .env (create with your keys)
├── .env.example ⭐ (modified)
├── GEMINI_INTEGRATION_SUMMARY.md (documentation)
├── QUICK_GEMINI_SETUP.md (setup guide)
├── GEMINI_MIGRATION_COMPLETE.md (overview)
├── GEMINI_CHANGES_CHECKLIST.md (what changed)
├── FOR_TEAM_MEMBERS.md (team guide)
└── GEMINI_REFERENCE_CARD.md (this file)

⭐ = Files related to Gemini integration
```

## Task Decomposition Output

```python
{
  "subtasks": [
    {
      "text": "Collect W2 income documentation",
      "task_type": "tax_filing",
      "weight": 0.9,
      "rationale": "Essential for income reporting"
    },
    {
      "text": "Gather itemized deduction receipts",
      "task_type": "tax_filing",
      "weight": 0.8,
      "rationale": "Required for deduction claims"
    }
  ]
}
```

## Service Interface (Both Providers)

```python
class LLMService:
    
    def generate(prompt: str, system: str = None, 
                temperature: float = 0.7) -> str:
        """Generate text response"""
    
    def decompose_task(task: str, min_subtasks: int = 2,
                      max_subtasks: int = 8,
                      context: dict = None) -> List[Dict]:
        """Break down task into subtasks"""
    
    def score_plan_quality(task: str, 
                          workflow: Dict) -> float:
        """Score workflow match (0-1)"""
```

## Configuration Switching

### Use Gemini
```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key
```

### Use Claude
```env
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-key
```

**No code changes needed!** Same interface, different provider.

## Testing Checklist

```bash
# Test 1: Import check
python -c "from config import get_llm_service"

# Test 2: Service initialization
python config.py

# Test 3: Configuration validation
python -c "from config import Config; Config.validate()"

# Test 4: Task decomposition
python << 'EOF'
from config import get_llm_service
service = get_llm_service()
result = service.decompose_task("test task")
print(f"Success: {len(result)} subtasks")
EOF
```

## Common Commands

```bash
# View current configuration
cd backend && python config.py

# Install dependencies
pip install -r requirements.txt

# Update single package
pip install google-generativeai==0.7.0

# Check imports work
python -c "import google.generativeai; print('OK')"

# Test with custom task
python << 'EOF'
from config import get_llm_service
service = get_llm_service()
subtasks = service.decompose_task("your task here")
for s in subtasks:
    print(f"- {s['text']}")
EOF
```

## Environment Template

```bash
# Copy this to backend/.env

# LLM Provider
LLM_PROVIDER=gemini
GEMINI_API_KEY=<paste-your-key-here>
GEMINI_MODEL=gemini-2.0-flash
GEMINI_MAX_TOKENS=4096

# Optional: Claude backup
# ANTHROPIC_API_KEY=<your-anthropic-key>

# Embedding service
JINA_API_KEY=<your-jina-key>
JINA_MODEL=jina-embeddings-v3
JINA_EMBEDDING_DIM=1024

# Elasticsearch
ELASTIC_CLOUD_ID=<your-cloud-id>
ELASTIC_API_KEY=<your-api-key>
ELASTIC_INDEX_NAME=workflow_marketplace

# Flask
FLASK_ENV=development
FLASK_DEBUG=True

# Cache
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0
CACHE_TTL_SECONDS=3600

# Algorithm
SCORE_THRESHOLD_GOOD=0.85
SCORE_IMPROVEMENT_EPSILON=0.1
MAX_RECURSION_DEPTH=2
SUBTASKS_MIN=2
SUBTASKS_MAX=8
```

## Troubleshooting Quick Links

| Issue | Solution |
|-------|----------|
| "GEMINI_API_KEY not set" | Check `backend/.env` has the key |
| Module not found | Run `pip install -r requirements.txt` |
| Invalid API key | Get new key from https://ai.google.dev/ |
| Slow responses | Might be rate limited - check quota |
| Import errors | Make sure you're in `backend/` directory |

## Performance Expectations

```
Task Decomposition:
  Input: Complex task description
  Time: 1-2 seconds
  Output: 2-8 subtasks with metadata

Quality Scoring:
  Input: Task + workflow
  Time: 0.5-1 second  
  Output: 0-1 confidence score

Both providers have similar performance profile.
Gemini 2.0 Flash typically slightly faster.
```

## Architecture Diagram

```
┌──────────────────────┐
│  Application Code    │
│ (no changes needed)  │
└──────────┬───────────┘
           │
           ▼
    ┌─────────────┐
    │  .env File  │
    │  LLM_       │
    │  PROVIDER   │
    └──────┬──────┘
           │
      ┌────┴────┐
      │          │
      ▼          ▼
  ┌────────┐  ┌────────┐
  │ Gemini │  │ Claude │
  │Service │  │Service │
  └────────┘  └────────┘
      │          │
      ▼          ▼
   Gemini      Anthropic
   API          API
```

## Documentation Map

```
START HERE
    │
    ├─→ FOR_TEAM_MEMBERS.md (5 min read)
    │   └─→ QUICK_GEMINI_SETUP.md (10 min setup)
    │
    ├─→ GEMINI_INTEGRATION_SUMMARY.md (20 min read)
    │   └─→ Code implementation details
    │
    ├─→ GEMINI_MIGRATION_COMPLETE.md (15 min read)
    │   └─→ Full feature overview
    │
    └─→ GEMINI_REFERENCE_CARD.md (this file)
        └─→ Quick lookup
```

## Key Features

| Feature | Support | Notes |
|---------|---------|-------|
| Task Decomposition | ✅ | Break prompts into subtasks |
| Prompt Classification | ✅ | Categorize by task type |
| Workflow Scoring | ✅ | Match workflows to tasks |
| Error Handling | ✅ | Graceful fallbacks |
| Security Validation | ✅ | Prompt injection protection |
| Provider Switching | ✅ | Via environment variable |
| Backward Compatibility | ✅ | Existing code works |

## Support & Resources

```
API Key Issues          → https://ai.google.dev/
Technical Questions    → Google AI Python SDK on GitHub
Implementation Help    → GEMINI_INTEGRATION_SUMMARY.md
Setup Help            → QUICK_GEMINI_SETUP.md
Team Onboarding       → FOR_TEAM_MEMBERS.md
Configuration Issues  → backend/config.py docstrings
```

## Version Info

```
Gemini Python SDK:     google-generativeai==0.7.0
Claude Python SDK:     anthropic==0.49.0 (optional)
Minimum Python:        3.8+
Recommended Python:    3.10+
```

## At a Glance

✅ **Easy Setup** - 5 minute configuration  
✅ **Fast** - Gemini 2.0 Flash optimized for speed  
✅ **Free Tier** - Generous quotas available  
✅ **No Code Changes** - Configuration-based switching  
✅ **Production Ready** - Error handling, validation, security  
✅ **Well Documented** - 6 comprehensive guides  
✅ **Backward Compatible** - Existing code works as-is  
✅ **Flexible** - Switch between providers anytime  

---

**Status**: Ready to Deploy 🚀  
**Last Updated**: 2026-10-27  
**Provider**: Google Gemini AI  
**Default Model**: gemini-2.0-flash  
