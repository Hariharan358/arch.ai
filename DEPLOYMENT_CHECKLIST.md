# ✅ Gemini AI - Deployment Checklist

## Pre-Deployment (Local Dev)

### Setup
- [ ] Get Gemini API key from https://ai.google.dev/
- [ ] Create `backend/.env` file
- [ ] Add `LLM_PROVIDER=gemini` to backend/.env
- [ ] Add `GEMINI_API_KEY=your-key` to backend/.env
- [ ] Verify other required keys are present (JINA_API_KEY, ELASTIC_CLOUD_ID/HOST)

### Installation
- [ ] Run `pip install -r backend/requirements.txt`
- [ ] Verify no import errors: `python -c "import google.generativeai"`
- [ ] Run `cd backend && python config.py`

### Local Testing
- [ ] Test service initialization: `python -c "from config import get_llm_service; get_llm_service()"`
- [ ] Test task decomposition with sample task
- [ ] Test workflow scoring with mock workflow
- [ ] Run existing test suite (should all pass)
- [ ] No breaking changes detected

---

## Pre-Deployment (Staging)

### Configuration
- [ ] Set `LLM_PROVIDER=gemini` in staging environment
- [ ] Set `GEMINI_API_KEY` in staging secrets
- [ ] Verify all other environment variables are correct
- [ ] Database migrations completed (if any - there shouldn't be)

### Deployment
- [ ] Deploy backend code with new services
- [ ] Install dependencies: `pip install -r requirements.txt`
- [ ] Run configuration validation script
- [ ] No deployment errors

### Integration Testing
- [ ] Test API endpoints that use task decomposition
- [ ] Test prompt classification workflows
- [ ] Test workflow scoring / matching
- [ ] Verify response times acceptable
- [ ] Check for any error messages in logs
- [ ] Monitor resource usage (CPU, memory)

### Monitoring Setup
- [ ] Set up Gemini API usage monitoring
- [ ] Configure alerts for quota limits
- [ ] Set up error tracking / alerting
- [ ] Configure performance monitoring
- [ ] Document baseline metrics

### Performance Validation
- [ ] Task decomposition: < 2 seconds
- [ ] Workflow scoring: < 1 second
- [ ] No latency regression vs Claude
- [ ] Error rate < 0.1%
- [ ] Fallback mechanisms working correctly

---

## Pre-Deployment (Production)

### Final Verification
- [ ] All staging tests passed
- [ ] Performance metrics acceptable
- [ ] No data loss or corruption
- [ ] Error tracking working
- [ ] Alerting configured
- [ ] Rollback plan documented

### Production Configuration
- [ ] `LLM_PROVIDER=gemini` in production env vars
- [ ] `GEMINI_API_KEY` in production secrets
- [ ] All other configs verified
- [ ] Database replicas synced (if applicable)

### Backup & Rollback
- [ ] Database backups current
- [ ] Previous Claude-based version tagged in git
- [ ] Rollback procedure documented
- [ ] Team knows how to rollback
- [ ] Estimated rollback time: < 5 minutes

### Communication
- [ ] Team notified of deployment
- [ ] Deployment window documented
- [ ] On-call engineer assigned
- [ ] Stakeholders notified
- [ ] Support team briefed on changes

---

## Deployment Day

### Pre-Deployment
- [ ] All checklist items above completed
- [ ] Emergency contact numbers verified
- [ ] Rollback procedure reviewed
- [ ] Deployment window confirmed
- [ ] No critical bugs in staging

### Deployment Steps
```bash
# Step 1: Stop old backend (if rolling restart)
systemctl stop backend

# Step 2: Deploy new code
git pull origin main
git checkout [commit-hash]

# Step 3: Install dependencies
pip install -r backend/requirements.txt

# Step 4: Run any migrations (if needed)
# No migrations expected for this change
cd backend
python -c "from config import initialize_services; initialize_services()"

# Step 5: Start backend
systemctl start backend

# Step 6: Verify startup
systemctl status backend
sleep 5
curl http://localhost:5001/health
```

- [ ] Code deployed successfully
- [ ] Dependencies installed
- [ ] No startup errors
- [ ] Service healthy (health check passing)

### Post-Deployment Testing
- [ ] Check application logs for errors
- [ ] Test health endpoint responds
- [ ] Test API endpoint that uses LLM
- [ ] Verify response times acceptable
- [ ] Monitor error rates (should be low)

### Monitoring (First Hour)
- [ ] Check API latency
- [ ] Monitor error rates
- [ ] Check Gemini API usage
- [ ] Verify error logging
- [ ] Check application logs
- [ ] Monitor resource utilization

### Monitoring (First Day)
- [ ] No unexpected errors
- [ ] Performance within expectations
- [ ] API quota not exceeded
- [ ] All features working
- [ ] User feedback (if any) positive

---

## Post-Deployment

### Verification (Day 1)
- [ ] All endpoints responding normally
- [ ] Task decomposition working
- [ ] Workflow scoring working
- [ ] Error rates normal
- [ ] Performance metrics normal
- [ ] No customer complaints

### Verification (Day 1-7)
- [ ] Continued normal operation
- [ ] No unexpected behavior
- [ ] API quotas within expected usage
- [ ] Cost aligned with estimates
- [ ] All team members verified working

### Documentation
- [ ] Update deployment notes
- [ ] Document any issues encountered
- [ ] Update runbooks if needed
- [ ] Archive old configuration
- [ ] Update team knowledge base

### Cleanup
- [ ] Remove old Claude service references (if applicable)
- [ ] Archive old configuration backups
- [ ] Update documentation to reflect current state
- [ ] Close related issues/PRs

---

## Rollback Procedure (If Needed)

**Decision Point**: If deployment has critical issues

```bash
# Step 1: Stop current backend
systemctl stop backend

# Step 2: Revert to previous version
git checkout [previous-commit-hash]

# Step 3: Revert configuration
# Change LLM_PROVIDER back to anthropic
# Or restore from previous .env backup

# Step 4: Install previous dependencies
pip install -r backend/requirements.txt

# Step 5: Start backend
systemctl start backend

# Step 6: Verify
curl http://localhost:5001/health
```

**Rollback Time**: < 5 minutes  
**Data Impact**: None (no database changes)  
**Service Downtime**: ~2 minutes  

---

## Success Criteria

### Must Have ✅
- [ ] Application starts without errors
- [ ] All API endpoints respond
- [ ] Task decomposition works
- [ ] Workflow scoring works
- [ ] Error rate < 1%
- [ ] No data loss

### Should Have ⚠️
- [ ] Performance ≥ 95% of previous
- [ ] All team members verified working
- [ ] No customer complaints
- [ ] Error logging working

### Nice To Have 🎁
- [ ] Response time < 1 second
- [ ] Zero error rate
- [ ] Improved performance vs Claude
- [ ] Cost savings realized

---

## Sign-Off

| Role | Name | Date | Sign-Off |
|------|------|------|----------|
| Backend Lead | _____________ | ______ | ☐ |
| DevOps Lead | _____________ | ______ | ☐ |
| Product Lead | _____________ | ______ | ☐ |
| QA Lead | _____________ | ______ | ☐ |

---

## Important Contacts

| Role | Name | Phone | Email |
|------|------|-------|-------|
| Deployment Lead | _____________ | ______ | ______ |
| On-Call Engineer | _____________ | ______ | ______ |
| DevOps Support | _____________ | ______ | ______ |
| Escalation | _____________ | ______ | ______ |

---

## Notes & Issues Log

**Deployment Date**: ___________  
**Deployment Time**: ___________  
**Deployed By**: ___________  

### Issues Encountered
1. _________________________________________________________________
2. _________________________________________________________________
3. _________________________________________________________________

### Resolution
_________________________________________________________________

### Lessons Learned
_________________________________________________________________

---

## Post-Deployment Review (48 Hours)

- [ ] Performance metrics reviewed
- [ ] Error rates acceptable
- [ ] No customer complaints
- [ ] Cost within budget
- [ ] Team feedback positive
- [ ] All success criteria met
- [ ] Ready to close deployment

**Deployment Status**: ✅ **SUCCESSFUL**

---

## Configuration Files Affected

```
backend/
├── config.py ........................ Modified (provider selection)
├── requirements.txt ................. Modified (added google-generativeai)
├── services/
│   ├── __init__.py .................. Modified (export GeminiService)
│   └── gemini_service.py ............ NEW FILE (Gemini implementation)
├── .env ............................. CREATE (Add your keys)
└── orchestrator.py .................. No changes (backward compatible)

Root Level:
└── .env.example ..................... Modified (configuration template)
```

---

## Metrics to Monitor

```
Performance:
  - Request latency (p50, p95, p99)
  - Error rate (should be < 0.1%)
  - CPU usage
  - Memory usage
  - Disk I/O

API Usage:
  - Gemini API calls per hour
  - Total tokens used
  - API quota remaining
  - Cost (if applicable)

Application Health:
  - Service health checks passing
  - Error logs (should be minimal)
  - Warning logs (should be minimal)
  - Uptime (should be 99.9%+)
```

---

## Troubleshooting During Deployment

| Issue | Solution |
|-------|----------|
| "GEMINI_API_KEY not set" | Check environment variables are set |
| Module not found | Run `pip install -r requirements.txt` |
| Slow responses | Check Gemini API quota / rate limits |
| High error rate | Check API key validity, check logs |
| Service won't start | Check config.py for errors, check logs |

---

## Questions?

Refer to these documentation files:
- `GEMINI_INTEGRATION_SUMMARY.md` - Technical details
- `GEMINI_REFERENCE_CARD.md` - Quick reference
- `FOR_TEAM_MEMBERS.md` - Team guide
- `QUICK_GEMINI_SETUP.md` - Setup instructions

---

**Deployment Package Version**: 1.0  
**Gemini Model**: gemini-2.0-flash  
**Status**: Ready for Deployment ✅
