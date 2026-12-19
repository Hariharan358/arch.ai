# Quick Gemini Setup Guide

## 1. Get Your Gemini API Key

1. Go to https://ai.google.dev/
2. Click **"Get started in Google AI Studio"**
3. Sign in with your Google account
4. Click **"Create API key"**
5. Choose **"Create API key in new project"**
6. Copy the generated API key

## 2. Update Your Backend Configuration

Create or update `backend/.env`:

```env
# Select Gemini as the LLM provider
LLM_PROVIDER=gemini

# Add your Gemini API key
GEMINI_API_KEY=your-api-key-here

# Optional: Choose a different Gemini model
# GEMINI_MODEL=gemini-1.5-pro

# Keep other configurations...
JINA_API_KEY=your-jina-key
ELASTIC_CLOUD_ID=your-elastic-cloud-id
# ... rest of your config
```

## 3. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

The `google-generativeai` package is now included in requirements.txt.

## 4. Test the Integration

Run this test script in `backend/`:

```python
import os
from config import initialize_services, get_llm_service

# Initialize all services
services = initialize_services()

# Get the LLM service (will be Gemini if LLM_PROVIDER=gemini)
llm_service = get_llm_service()

# Test task decomposition
test_task = "I need to file my Ohio 2024 taxes with W2 income"
print(f"\nTesting task decomposition with: '{test_task}'")

try:
    subtasks = llm_service.decompose_task(test_task, min_subtasks=2, max_subtasks=4)
    print(f"\n✓ Successfully decomposed into {len(subtasks)} subtasks:")
    for i, st in enumerate(subtasks, 1):
        print(f"  {i}. {st['text']}")
        print(f"     Type: {st['task_type']}, Weight: {st['weight']}")
except Exception as e:
    print(f"✗ Error: {e}")
```

Save as `test_gemini.py` and run:

```bash
python test_gemini.py
```

## 5. Available Gemini Models

| Model | Speed | Quality | Use Case |
|-------|-------|---------|----------|
| gemini-2.0-flash | ⚡ Fastest | Excellent | Default, recommended |
| gemini-1.5-pro | ⚠️ Slower | Best | Complex tasks |
| gemini-1.5-flash | ⚡ Fast | Good | Budget-conscious |

## 6. Switching Back to Claude (Optional)

If you want to switch back to Anthropic Claude:

```env
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-key
```

## Troubleshooting

### "GEMINI_API_KEY not set" Error
- Check your `backend/.env` file exists and has `GEMINI_API_KEY=your-key`
- Make sure you're in the `backend/` directory when running Python

### "Invalid API key" Error
- Visit https://ai.google.dev/ and verify your API key
- Check for accidental spaces or characters in the key

### Rate Limiting Issues
- Gemini has generous free tier quotas
- Check your usage at https://ai.google.dev/

### Model Not Found
- Use supported models: `gemini-2.0-flash`, `gemini-1.5-pro`, `gemini-1.5-flash`
- Check https://ai.google.dev/models for latest available models

## Key Features Now Working with Gemini

✓ **Task Decomposition**: Breaking complex tasks into searchable subtasks  
✓ **Prompt Classification**: Categorizing prompts by task type  
✓ **Workflow Scoring**: Matching workflows to user tasks  
✓ **Query Understanding**: Semantic analysis of user queries  

## Support

For issues or questions:
- [Google AI Python SDK Docs](https://github.com/google/generative-ai-python)
- [Google AI Studio](https://aistudio.google.com)
- Check `GEMINI_INTEGRATION_SUMMARY.md` for detailed technical documentation
