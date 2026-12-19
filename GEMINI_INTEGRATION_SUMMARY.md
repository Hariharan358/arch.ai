# Gemini AI Integration Summary

This document summarizes the changes made to integrate Google Gemini AI as an alternative to Anthropic Claude for the LLM operations in the backend.

## Changes Made

### 1. New Service: GeminiService
**File:** `backend/services/gemini_service.py`

Created a new `GeminiService` class that mirrors the functionality of `ClaudeService` but uses Google's Generative AI API instead:
- `generate()`: Generate text using Gemini
- `decompose_task()`: Break down tasks into subtasks for understanding and prompt classification
- `score_plan_quality()`: Score how well a workflow matches a task

The service implements the same interface as Claude service for seamless switching.

### 2. Updated Configuration System
**File:** `backend/config.py`

- Added `LLM_PROVIDER` environment variable to select between "anthropic" and "gemini"
- Added Gemini-specific configuration options:
  - `GEMINI_API_KEY`: Your Google Generative AI API key
  - `GEMINI_MODEL`: Model name (default: "gemini-2.0-flash")
  - `GEMINI_MAX_TOKENS`: Maximum tokens for generation

- Created a unified `get_llm_service()` function that returns the appropriate service based on `LLM_PROVIDER`
- Maintained backward compatibility with `get_claude_service()` for existing code

### 3. Updated Environment Configuration
**File:** `.env.example`

Added comprehensive documentation for backend environment variables including:
- LLM provider selection
- Both Anthropic and Gemini API credentials
- All other service configurations

### 4. Updated Dependencies
**File:** `backend/requirements.txt`

Added `google-generativeai==0.7.0` to support Gemini API calls.

### 5. Updated Services Module
**File:** `backend/services/__init__.py`

Exported `GeminiService` alongside existing services.

## How to Switch to Gemini

### Setup Steps

1. **Get a Gemini API Key:**
   - Visit https://ai.google.dev/
   - Sign in with your Google account
   - Create a new API key

2. **Update your `.env` file:**
   ```bash
   LLM_PROVIDER=gemini
   GEMINI_API_KEY=your-api-key-here
   GEMINI_MODEL=gemini-2.0-flash  # or another available model
   ```

3. **Install dependencies:**
   ```bash
   pip install -r backend/requirements.txt
   ```

## Switching Between Providers

### To use Gemini (default):
```bash
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key
```

### To use Claude:
```bash
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your-anthropic-key
```

## Available Gemini Models

- `gemini-2.0-flash` (recommended) - Latest fast model
- `gemini-1.5-pro` - Most capable model
- `gemini-1.5-flash` - Fast and efficient

Check [Google AI docs](https://ai.google.dev/models) for the latest available models.

## Task Decomposition & Classification

Both services support the same task decomposition and workflow classification functionality:

### Task Decomposition
Breaks down complex tasks into subtasks with:
- Text description
- Task type (tax_filing, travel_planning, data_parsing, real_estate_search, outreach, general)
- Weight (importance: 0-1)
- Rationale

### Plan Quality Scoring
Evaluates how well a workflow matches a user's task on a scale of 0-1.

## Security & Validation

Both services maintain the same security validation:
- Prompt injection protection
- Context validation
- Safe prompt building patterns
- Fallback mechanisms for errors

## Backward Compatibility

The changes are fully backward compatible:
- Existing code using `get_claude_service()` still works (with a deprecation warning if using Gemini)
- New code should use `get_llm_service()` for provider-agnostic LLM access
- All orchestrator and query decomposer code continues to work without changes

## Testing

To test the Gemini integration:

```python
import os
from config import get_llm_service

# This will use the provider specified in LLM_PROVIDER env var
service = get_llm_service()

# Test task decomposition
task = "I need to file my Ohio 2024 taxes with W2 income and itemized deductions"
subtasks = service.decompose_task(task, min_subtasks=2, max_subtasks=5)

for st in subtasks:
    print(f"- {st['text']} (type: {st['task_type']}, weight: {st['weight']})")
```

## Performance Notes

- Gemini 2.0 Flash is optimized for speed while maintaining quality
- Both services use temperature=0.3 for task decomposition (structured output)
- Both services use temperature=0.2 for quality scoring (consistency)

## Documentation

For more information:
- [Google AI Studio](https://aistudio.google.com)
- [Google Generative AI Python SDK](https://github.com/google/generative-ai-python)
- [Google AI Documentation](https://ai.google.dev/)
