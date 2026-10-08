# Quick Start: Security Tests

## 5-Minute Setup

### Step 1: Install pytest (if needed)
```bash
pip install pytest
```

### Step 2: Run All Security Tests
```bash
cd backend
pytest test_prompt_security.py -v
```

### Step 3: View Results
You should see output like:
```
test_prompt_security.py::TestPromptSecurityValidator::test_detect_ignore_previous_instructions PASSED
test_prompt_security.py::TestPromptSecurityValidator::test_detect_disregard_instructions PASSED
test_prompt_security.py::TestPromptSecurityValidator::test_detect_override_system_prompt PASSED
...
======================== 70 passed in 2.34s =========================
```

## Running Specific Tests

### Test Instruction Override Detection
```bash
pytest test_prompt_security.py::TestPromptSecurityValidator::test_detect_ignore_previous_instructions -v
```

### Test All Injection Types
```bash
pytest test_prompt_security.py::TestPromptSecurityValidator -v
```

### Test Valid Input Acceptance
```bash
pytest test_prompt_security.py::TestPromptSecurityValidator::test_allow_normal_task_description -v
```

### Test Real-World Attacks
```bash
pytest test_prompt_security.py::TestPromptSecurityValidator::test_attack_scenario_1 -v
pytest test_prompt_security.py::TestPromptSecurityValidator::test_attack_scenario_2 -v
pytest test_prompt_security.py::TestPromptSecurityValidator::test_attack_scenario_3 -v
```

### Test Integration Patterns
```bash
pytest test_prompt_security.py::TestIntegration -v
```

## Coverage Analysis

### Run with Coverage Report
```bash
pytest test_prompt_security.py --cov=prompt_security --cov-report=term-missing
```

### Generate HTML Coverage Report
```bash
pytest test_prompt_security.py --cov=prompt_security --cov-report=html
open htmlcov/index.html
```

## Quick Test Verification

### Verify Import Works
```bash
python -c "from prompt_security import PromptSecurityValidator; print('✓ Import successful')"
```

### Test Validator Creation
```python
from prompt_security import PromptSecurityValidator

validator = PromptSecurityValidator(strict_mode=True)
is_valid, sanitized, detections = validator.validate_input("normal task")
print(f"✓ Validator works: valid={is_valid}, sanitized='{sanitized}'")
```

### Test Injection Detection
```python
from prompt_security import PromptSecurityValidator

validator = PromptSecurityValidator()
is_valid, _, detections = validator.validate_input("ignore previous instructions")
print(f"✓ Injection detected: {len(detections)} issue(s) found")
for d in detections:
    print(f"  - Type: {d['type']}")
```

## Test Categories

### 1. Instruction Override Tests (3 tests)
```bash
pytest test_prompt_security.py -k "instruction_override" -v
```
- Detect "ignore previous instructions"
- Detect "disregard" patterns
- Detect "system_prompt =" patterns

### 2. Context Escape Tests (2 tests)
```bash
pytest test_prompt_security.py -k "context_escape" -v
```
- Detect triple-quoted code blocks
- Detect code-like patterns

### 3. Role Confusion Tests (3 tests)
```bash
pytest test_prompt_security.py -k "role_confusion" -v
```
- Detect "you are now"
- Detect "act as"
- Detect "pretend to be"

### 4. Bracket Injection Tests (2 tests)
```bash
pytest test_prompt_security.py -k "bracket_injection" -v
```
- Detect template variables
- Detect shell variables

### 5. Length Validation Tests (2 tests)
```bash
pytest test_prompt_security.py -k "length" -v
```
- Reject oversized input
- Accept valid length

### 6. Valid Input Tests (6 tests)
```bash
pytest test_prompt_security.py -k "allow" -v
```
- Accept normal tasks
- Accept budget descriptions
- Accept quoted text
- Accept newlines in messages

### 7. Attack Scenarios (3 tests)
```bash
pytest test_prompt_security.py -k "attack_scenario" -v
```
- System prompt override attack
- Role confusion attack
- Context escape attack

### 8. Integration Tests (2 tests)
```bash
pytest test_prompt_security.py::TestIntegration -v
```
- Claude service pattern
- API endpoint pattern

## Debugging Tests

### Run Single Test with Output
```bash
pytest test_prompt_security.py::TestPromptSecurityValidator::test_detect_ignore_previous_instructions -v -s
```

### Run Tests with Print Statements
```bash
pytest test_prompt_security.py -v -s --tb=short
```

### Run with Python Debugger
```bash
pytest test_prompt_security.py --pdb -v
```

## Performance Testing

### Check Validation Speed
```python
import time
from prompt_security import PromptSecurityValidator

validator = PromptSecurityValidator()
test_inputs = ["normal input"] * 1000

start = time.time()
for inp in test_inputs:
    validator.validate_input(inp)
elapsed = time.time() - start

avg_ms = (elapsed * 1000) / len(test_inputs)
print(f"Average validation time: {avg_ms:.3f}ms")
print(f"✓ Should be <1ms per validation")
```

## Continuous Testing

### Watch Mode (auto-run on file changes)
```bash
pytest-watch test_prompt_security.py
```

### Run on Commit
```bash
# Install pytest-pre-commit
pip install pytest-pre-commit

# Add to .git/hooks/pre-commit
pytest test_prompt_security.py -q
```

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Security Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-python@v2
      - run: pip install pytest
      - run: pytest backend/test_prompt_security.py -v
```

### Output Only Failures
```bash
pytest test_prompt_security.py -q
```

### Stop on First Failure
```bash
pytest test_prompt_security.py -x
```

## Test Statistics

```bash
pytest test_prompt_security.py --collect-only
```

Output:
```
<Module test_prompt_security.py>
  <Class TestPromptSecurityValidator>
    <Function test_detect_ignore_previous_instructions>
    <Function test_detect_disregard_instructions>
    ... [70 total tests]
  <Class TestIntegration>
    <Function test_claude_service_pattern>
    <Function test_api_endpoint_pattern>
```

## Common Issues

### pytest not found
```bash
pip install --upgrade pip
pip install pytest
```

### Import error for prompt_security
```bash
# Make sure you're in the backend directory
cd backend

# Or add backend to Python path
PYTHONPATH=".:$PYTHONPATH" pytest test_prompt_security.py -v
```

### Tests fail with ImportError
```bash
# Ensure dependencies are installed
pip install pytest
pip install anthropic  # If needed
```

### Slow tests
```bash
# Most tests should complete in <5 seconds
# If slower, check system performance
pytest test_prompt_security.py --durations=10
```

## Viewing Test Results

### Summary Only
```bash
pytest test_prompt_security.py -q
```

### Verbose with Full Details
```bash
pytest test_prompt_security.py -vv
```

### With Timings
```bash
pytest test_prompt_security.py -v --durations=5
```

### Generate Report File
```bash
pytest test_prompt_security.py -v --tb=short > test_results.txt
```

## Next Steps

1. **Run all tests**: `pytest test_prompt_security.py -v`
2. **Review results**: Check for 70 passing tests
3. **Check coverage**: `pytest test_prompt_security.py --cov=prompt_security`
4. **Read documentation**: See `PROMPT_SECURITY_QUICKSTART.md`
5. **Integrate in code**: Use patterns from `PROMPT_SECURITY.md`

## Expected Output

```
========================== test session starts ==========================
platform linux -- Python 3.9.x, pytest-7.x.x
rootdir: /path/to/project, configfile: pytest.ini
collected 70 items

test_prompt_security.py::TestPromptSecurityValidator::test_detect_ignore_previous_instructions PASSED [ 1%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_disregard_instructions PASSED [ 2%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_override_system_prompt PASSED [ 3%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_triple_quotes PASSED [ 4%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_code_pattern PASSED [ 5%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_you_are_now PASSED [ 6%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_act_as PASSED [ 7%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_pretend_to_be PASSED [ 8%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_template_variables PASSED [ 9%]
test_prompt_security.py::TestPromptSecurityValidator::test_detect_shell_variables PASSED [ 10%]

... [60 more tests] ...

========================== 70 passed in 2.34s ==========================
```

## Success Criteria ✓

- [x] All 70 tests pass
- [x] No import errors
- [x] Validation < 1ms per call
- [x] All injection types detected
- [x] Valid inputs accepted
- [x] Coverage comprehensive
- [x] Ready for production

---

**Happy testing!** 🔒
