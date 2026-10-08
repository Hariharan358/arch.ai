# Workflow Marketplace: System Architecture

## High-Level System Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            USER / AGENT REQUEST                                  │
│                      "File my Ohio 2024 taxes"                                   │
└─────────────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┴─────────────────┐
                    │                                   │
            ┌───────▼────────┐                 ┌───────▼────────┐
            │  PHASE 1:      │                 │   PHASE 2:     │
            │  ESTIMATE      │                 │   PURCHASE     │
            │  (No Payment)  │────────────────→│  (With Payment)│
            └────────────────┘                 └────────────────┘
                    │                                   │
                    ▼                                   ▼
            ┌─────────────────┐               ┌─────────────────┐
            │ 3-5 Solutions   │               │ Execution Plan  │
            │ (Summaries)     │               │ (Full Details)  │
            └─────────────────┘               └─────────────────┘
```

## Data Flow Architecture

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                                                                   │
│  1. UPLOAD & INDEXING                                                            │
│  ────────────────────                                                            │
│                                                                                   │
│  workflows.json ──→ Load ──→ Validate ──→ Text Generation ──→ JINA Embeddings    │
│                                                                    │              │
│                                                                    ▼              │
│                                                          [1024-dim Vector]       │
│                                                                    │              │
│                                                                    ▼              │
│                                                        Elasticsearch Index       │
│                                                        ├─ Dense vector           │
│                                                        ├─ Full text search       │
│                                                        └─ Metadata fields        │
│                                                                                  │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│  2. SEARCH & DISCOVERY                                                           │
│  ──────────────────────                                                          │
│                                                                                   │
│  User Query ──→ Sanitize ──→ Embed ──→ Hybrid Search ──→ Results               │
│       │         (Remove PII)   (JINA)   (kNN + BM25)      (Workflows)           │
│       │                                       │                                  │
│       │                                       └──→ Elasticsearch                 │
│       │                                             ├─ kNN: Vector similarity    │
│       │                                             └─ BM25: Text match         │
│       │                                                                          │
│       └─→ Decompose ──→ Search Recursive ──→ Combine ──→ ExecutionDAG          │
│           (Claude)      (Each subtask)      (Match workflows)                   │
│                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```

## Component Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                   API LAYER                                      │
├──────────┬──────────┬──────────────┬──────────────┬──────────────────┬──────────┤
│  GET     │  POST    │  POST        │  POST        │  POST            │  POST    │
│ /health  │ /search  │ /estimate    │ /buy         │ /purchase        │ /feedback│
└──────────┴──────────┴──────────────┴──────────────┴──────────────────┴──────────┘
                            │                              │
                            ▼                              ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                               SERVICE LAYER                                      │
├─────────────────────┬──────────────────┬──────────────────┬─────────────────────┤
│  ORCHESTRATOR       │  DECOMPOSER      │  RECOMPOSER      │  COMMERCE ENGINE    │
│  ─────────────────  │  ──────────────  │  ───────────────  │  ────────────────── │
│  - Pipeline control │  - Recursive     │  - DAG builder   │  - Payment tracking │
│  - Phase mgmt       │    algorithm     │  - Dependencies  │  - User credits     │
│  - Sanitization     │  - Subtasks      │  - Confidence    │  - Purchase logs    │
│  - Caching          │  - Scoring       │  - Pricing       │                     │
└─────────────────────┴──────────────────┴──────────────────┴─────────────────────┘
                            │                    │                    │
                            ▼                    ▼                    ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                            DATA ACCESS LAYER                                     │
├──────────────────────┬─────────────────────────┬──────────────┬──────────────────┤
│  ELASTICSEARCH       │  CLAUDE SERVICE         │  CACHE       │  DATABASE        │
│  ──────────────────  │  ───────────────────────│  ────────    │  ────────────    │
│  - Hybrid search     │  - Task decomposition  │  - Sessions  │  - Users         │
│  - Vector storage    │  - Plan scoring        │  - DAGs      │  - Credits       │
│  - kNN search        │  - LLM reasoning       │  - Pricing   │  - Transactions  │
│  - BM25 ranking      │                         │              │                  │
└──────────────────────┴─────────────────────────┴──────────────┴──────────────────┘
                            │                         │              │
                            ▼                         ▼              ▼
                   ┌──────────────┐        ┌─────────────────┐  ┌──────────────┐
                   │ Elasticsearch│        │ Claude API      │  │ PostgreSQL   │
                   │   Cloud      │        │ (Anthropic)     │  │ Database     │
                   └──────────────┘        └─────────────────┘  └──────────────┘
```

## Phase 1: Estimate Flow (Detailed)

```
POST /api/estimate
  │
  ├─ 1. RECEIVE & PARSE ────────────────────────────────────────────────────────┐
  │      query: "File my Ohio taxes"                                            │
  │      context: {state: "Ohio", year: 2024}                                   │
  │                                                                             │
  ├─ 2. SANITIZE ───────────────────────────────────────────────────────────────┤
  │      PrivacySanitizer.sanitize_query(context)                              │
  │      ├─ Remove PII: Names, SSN, exact income                               │
  │      ├─ Keep: State, year, form types                                      │
  │      └─ Output: clean_query, private_data (local only)                     │
  │                                                                             │
  ├─ 3. DECOMPOSE ──────────────────────────────────────────────────────────────┤
  │      Claude decomposes task into subtasks                                   │
  │      ├─ Subtask 1: "Calculate federal tax" (weight: 0.9)                  │
  │      ├─ Subtask 2: "File Ohio state tax" (weight: 0.95)                   │
  │      └─ Subtask 3: "Handle local tax" (weight: 0.7)                       │
  │                                                                             │
  ├─ 4. SEARCH ─────────────────────────────────────────────────────────────────┤
  │      For each subtask:                                                       │
  │      ├─ Generate query embedding (JINA)                                    │
  │      ├─ Hybrid search on Elasticsearch                                     │
  │      │  ├─ kNN: Find 10 closest workflows by vector similarity             │
  │      │  ├─ BM25: Find matching title/description/tags                      │
  │      │  └─ Combine scores and rank                                         │
  │      └─ Best match: Workflow object with score                             │
  │                                                                             │
  ├─ 5. RECOMPOSE ──────────────────────────────────────────────────────────────┤
  │      Combine workflows into ExecutionDAGs                                   │
  │      ├─ Create 3-5 solution candidates                                     │
  │      ├─ Each uses different combination of workflows                        │
  │      ├─ Infer dependencies (which must run first)                          │
  │      ├─ Calculate aggregate cost and confidence                            │
  │      └─ Output: List[ExecutionDAG]                                         │
  │                                                                             │
  ├─ 6. CACHE ──────────────────────────────────────────────────────────────────┤
  │      Cache service stores DAGs for Phase 2                                  │
  │      ├─ Key: session_id (unique per estimate)                              │
  │      ├─ Value: {sol_1: dag1, sol_2: dag2, ...}                             │
  │      └─ TTL: 1 hour (user must purchase within time)                       │
  │                                                                             │
  ├─ 7. SUMMARIZE ──────────────────────────────────────────────────────────────┤
  │      Only return summary (no full workflow details)                         │
  │      ├─ Solution ID (sol_1, sol_2, ...)                                    │
  │      ├─ Title (human-readable)                                             │
  │      ├─ Confidence score (0-1)                                             │
  │      ├─ Coverage (2/3 subtasks matched)                                    │
  │      └─ Pricing (download_cost, execution_cost, total)                     │
  │                                                                             │
  └─ 8. RETURN ─────────────────────────────────────────────────────────────────┬─
       {
         "session_id": "sess_xyz789",
         "solutions": [
           {
             "solution_id": "sol_1",
             "title": "Federal → Ohio → Local",
             "confidence_score": 0.88,
             "coverage": "3/3",
             "pricing": {
               "download_cost": 650,
               "execution_cost": 1900,
               "total_cost": 2550
             }
           }
         ]
       }
```

## Phase 2: Purchase Flow (Detailed)

```
POST /api/buy
  │
  ├─ 1. VALIDATE REQUEST ───────────────────────────────────────────────────────┐
  │      ├─ session_id: "sess_xyz789" (from Phase 1)                           │
  │      ├─ solution_id: "sol_1"                                               │
  │      └─ user_id: "user_123"                                                │
  │                                                                             │
  ├─ 2. RETRIEVE CACHED DAG ────────────────────────────────────────────────────┤
  │      cached_dag = cache_service.get_solution(session_id, solution_id)      │
  │      └─ Returns full ExecutionDAG with all workflows & steps               │
  │                                                                             │
  ├─ 3. PROCESS PAYMENT ────────────────────────────────────────────────────────┤
  │      total_cost = dag.total_cost (= 2550 tokens)                           │
  │      ├─ Check user credits: 10,000 > 2550? ✓                              │
  │      ├─ Charge user: 10,000 - 2,550 = 7,450 remaining                     │
  │      └─ Return receipt: {success, cost, remaining}                         │
  │                                                                             │
  ├─ 4. AUDIT LOG ──────────────────────────────────────────────────────────────┤
  │      Log for compliance:                                                    │
  │      ├─ user_id, session_id, solution_id                                   │
  │      ├─ workflows purchased: [ohio_w2_itemized_2024, federal_1040_w2, ...] │
  │      ├─ cost: 2550 tokens                                                  │
  │      └─ timestamp: 2024-01-15T10:30:00Z                                    │
  │                                                                             │
  ├─ 5. SERIALIZE EXECUTION PLAN ────────────────────────────────────────────────┤
  │      execution_plan = dag.to_dict_with_workflows()                         │
  │      └─ Includes full workflow objects with:                               │
  │         ├─ steps: Complete instructions                                    │
  │         ├─ edge_cases: Important special cases                             │
  │         ├─ domain_knowledge: Key concepts                                  │
  │         ├─ examples: Sample usage                                          │
  │         └─ dependencies: Execution order                                   │
  │                                                                             │
  ├─ 6. INCLUDE METADATA ────────────────────────────────────────────────────────┤
  │      ├─ execution_order: ["subtask_0", "subtask_1", "subtask_2"]           │
  │      ├─ root_ids: ["subtask_0"] (where to start)                           │
  │      ├─ dependencies: (what each node depends on)                          │
  │      └─ pricing breakdown: (how costs calculated)                          │
  │                                                                             │
  └─ 7. RETURN COMPLETE PLAN ───────────────────────────────────────────────────┬─
       {
         "success": true,
         "execution_plan": {
           "nodes": [
             {
               "id": "subtask_0",
               "description": "Calculate federal tax",
               "workflow": {
                 "workflow_id": "federal_1040_w2",
                 "title": "Federal 1040 (W2)",
                 "steps": [
                   {"step": 1, "thought": "...", "action": "..."},
                   ...
                 ],
                 "edge_cases": [...],
                 "domain_knowledge": [...]
               },
               "dependencies": [],
               "execution_order": [0, 1, 2]
             },
             ...
           ],
           "execution_order": ["subtask_0", "subtask_1", "subtask_2"],
           "pricing": {
             "total_download_cost": 650,
             "total_execution_cost": 1900,
             "total_cost_tokens": 2550
           }
         },
         "receipt": {
           "user_id": "user_123",
           "total_cost": 2550,
           "remaining_credits": 7450,
           "timestamp": "2024-01-15T10:30:00Z"
         }
       }
```

## Search Algorithm Flow

```
RECURSIVE SEARCH ALGORITHM
────────────────────────────

search(task_description="File my Ohio taxes", depth=0)
│
├─ STEP 1: Broad search on original task ──────────────────────────────────────┐
│          Elasticsearch hybrid search                                          │
│          ├─ Query embedding: [1024-dim vector from JINA]                     │
│          ├─ kNN search: Find 10 closest by vector similarity                 │
│          ├─ BM25 search: Match keywords in title/description                 │
│          └─ Results: 10 candidates with scores                               │
│                                                                              │
├─ STEP 2: Score best candidate ──────────────────────────────────────────────┤
│          Claude rates workflow quality (0-1)                                 │
│          score = claude_service.score_plan_quality(task, best_workflow)      │
│          └─ If score ≥ 0.8 (threshold_good): ✓ Direct match!                │
│                                                                              │
├─ STEP 3: If good score, return direct plan ────────────────────────────────┤
│          ├─ plan_type: "direct"                                             │
│          ├─ workflows: [best_workflow]                                      │
│          └─ overall_score: 0.85 (good!)                                     │
│                                                                              │
├─ STEP 4: If score < 0.8, decompose into subtasks ───────────────────────────┤
│          Claude breaks task into parts                                       │
│          subtasks = claude_service.decompose_task(                           │
│              task_description,                                               │
│              min_subtasks=2,                                                 │
│              max_subtasks=8                                                  │
│          )                                                                   │
│          Results:                                                             │
│          ├─ Subtask 1: "Calculate federal tax" (weight=0.9)                 │
│          ├─ Subtask 2: "File Ohio tax" (weight=0.95)                        │
│          └─ Subtask 3: "Handle local tax" (weight=0.7)                      │
│                                                                              │
├─ STEP 5-7: Search each subtask & compose solutions ────────────────────────┤
│            For each subtask:                                                │
│            ├─ Search Elasticsearch (same hybrid search)                     │
│            ├─ Get top 3 candidates per subtask                              │
│            ├─ Pick best match                                               │
│            └─ Track confidence & coverage                                   │
│                                                                              │
│            Composite score = weighted_avg(per_subtask_scores) × coverage     │
│            ├─ Coverage = 3/3 subtasks matched = 100% ✓                      │
│            ├─ Per-subtask scores averaged                                    │
│            └─ If still < 0.8: might decompose further                       │
│                                                                              │
├─ STEP 8: If composite good, return composite plan ────────────────────────┤
│          ├─ plan_type: "composite"                                          │
│          ├─ workflows: [fed_workflow, ohio_workflow, local_workflow]        │
│          ├─ subtasks: [...] (which subtask each workflow solves)            │
│          └─ overall_score: 0.82 (good composite!)                           │
│                                                                              │
├─ STEP 9: If still weak & depth < 2, try recursive split ──────────────────┤
│          ├─ Find worst-matching subtask                                      │
│          ├─ Try to search within workflow's nested steps (nodes)            │
│          ├─ Or decompose that subtask further (recursion)                   │
│          └─ Recompose with better match                                     │
│                                                                              │
└─ STEP 10: Return best plan found ─────────────────────────────────────────┬─
           (whether direct or composite)
           Returns: SearchPlan object with workflows, score, subtasks
```

## Pricing Deduplication Logic

```
SCENARIO: 3 subtasks share same workflow

Workflows:
├─ Subtask 1 → ohio_it1040
├─ Subtask 2 → ohio_it1040  (same workflow!)
└─ Subtask 3 → federal_1040

Pricing Calculation:

WRONG (without deduplication):
├─ Download: ohio_it1040 (3 × $200) = $600  ❌
├─ Download: federal_1040 = $250
├─ Total download: $850  ❌
└─ Overcharges user by $400!

CORRECT (with deduplication):
├─ Track unique workflow IDs: {ohio_it1040, federal_1040}
├─ Download: ohio_it1040 = $200 (counted once)  ✓
├─ Download: federal_1040 = $250
├─ Total download: $450  ✓
└─ Execution (per node): 3 × $800 = $2,400

Code:
┌────────────────────────────────────────────────────────┐
│ unique_workflows = set()                               │
│ total_download = 0                                     │
│ total_execution = 0                                    │
│                                                        │
│ for node in dag.nodes.values():                        │
│     # Download: charge once per unique workflow      │
│     if node.workflow_id not in unique_workflows:      │
│         unique_workflows.add(node.workflow_id)        │
│         total_download += node.download_cost          │
│                                                        │
│     # Execution: charge per node (not deduplicated)  │
│     total_execution += node.execution_cost            │
│                                                        │
│ dag.total_download_cost = total_download  ✓           │
│ dag.total_execution_cost = total_execution  ✓         │
└────────────────────────────────────────────────────────┘
```

## Data Model Relationships

```
WORKFLOW (Template)
├─ Attributes:
│  ├─ workflow_id (unique)
│  ├─ title, description
│  ├─ task_type (tax_filing, travel_planning, etc.)
│  ├─ state, year, location (filters)
│  ├─ download_cost, execution_tokens
│  ├─ steps (list of instructions)
│  ├─ edge_cases (known exceptions)
│  ├─ domain_knowledge (key concepts)
│  └─ embedding (JINA vector for search)
│
└─ Storage: Elasticsearch index

SUBTASK (Decomposition)
├─ Attributes:
│  ├─ text (description)
│  ├─ task_type
│  ├─ weight (importance)
│  └─ rationale
│
└─ Created by: Claude during decomposition

SUBTASK_NODE (DAG Node)
├─ Attributes:
│  ├─ id (unique in DAG)
│  ├─ description
│  ├─ workflow (reference to Workflow)
│  ├─ dependencies (list of other node IDs)
│  ├─ children (nodes that depend on this)
│  └─ confidence_score
│
└─ Part of: ExecutionDAG

EXECUTION_DAG (Solution)
├─ Attributes:
│  ├─ nodes (Dict[id → SubtaskNode])
│  ├─ execution_order (topological sort)
│  ├─ root_ids (starting nodes)
│  ├─ total_download_cost (deduplicated)
│  ├─ total_execution_cost (per node)
│  └─ overall_confidence
│
├─ Created by: Recomposer
├─ Storage: Cache service
└─ Used by: Phase 2 (purchase)

RELATIONSHIP DIAGRAM:
┌──────────────────────────────────────────────────────┐
│                  ExecutionDAG                        │
│  (Solution for specific user task)                  │
│                                                      │
│  ├─ nodes: {                                        │
│  │    "subtask_0": SubtaskNode {                   │
│  │      workflow: ┌──────────────────────────┐     │
│  │               │ Workflow (Template)       │     │
│  │               │ ├─ steps: [...]          │     │
│  │               │ ├─ edge_cases: [...]     │     │
│  │               │ ├─ domain_knowledge      │     │
│  │               │ └─ embedding             │     │
│  │               └──────────────────────────┘     │
│  │      dependencies: []                          │
│  │      children: ["subtask_1"]                   │
│  │    },                                          │
│  │    "subtask_1": SubtaskNode {                 │
│  │      workflow: [Workflow 2]                   │
│  │      dependencies: ["subtask_0"]              │
│  │      children: []                             │
│  │    }                                           │
│  │  }                                             │
│  │                                                │
│  └─ execution_order: ["subtask_0", "subtask_1"]  │
│                                                   │
└──────────────────────────────────────────────────────┘
```

## Key Concepts Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      KEY MARKETPLACE CONCEPTS                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  WORKFLOW = Template (Pre-made solution for common task type)              │
│  ├─ Uploaded once by expert                                               │
│  ├─ Indexed with JINA embeddings                                          │
│  ├─ Stored in Elasticsearch                                               │
│  ├─ Reusable by many users                                                │
│  └─ Pricing: Fixed download_cost + execution_tokens                       │
│                                                                             │
│  EXECUTION_DAG = Custom solution for specific user                         │
│  ├─ Generated on demand (during Phase 1)                                   │
│  ├─ Combines multiple workflows                                            │
│  ├─ Cached for later retrieval (Phase 2)                                   │
│  ├─ Unique to each user's query                                            │
│  └─ Pricing: Download costs deduplicated + execution costs per node        │
│                                                                             │
│  HYBRID SEARCH = Vector similarity + Text matching                         │
│  ├─ kNN (semantic): "What workflows are similar to query?"                 │
│  ├─ BM25 (keyword): "What workflows mention these terms?"                  │
│  ├─ Combine scores: Best of both approaches                                │
│  └─ Result: Most relevant workflows ranked by match quality                │
│                                                                             │
│  RECURSIVE DECOMPOSITION = Break complex tasks into parts                  │
│  ├─ Try direct search first                                               │
│  ├─ If no good match, decompose (Claude)                                   │
│  ├─ Search each subtask                                                    │
│  ├─ Combine results into composite plan                                    │
│  └─ If still weak, recursively decompose harder subtasks                   │
│                                                                             │
│  PRIVACY ARCHITECTURE = Public search + Private execution                  │
│  ├─ Public: Sanitized query sent to marketplace                            │
│  ├─ Private: User's sensitive data stays local                             │
│  ├─ Workflows: Generic steps, no user data embedded                        │
│  └─ Execution: User fills private data into generic steps                  │
│                                                                             │
│  TWO-PHASE PURCHASE = Estimate before committing                           │
│  ├─ Phase 1: Show options + pricing (no charge)                            │
│  ├─ User reviews and decides                                               │
│  └─ Phase 2: Only charge when user confirms                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

This architecture enables:
- ✓ Efficient search of large workflow libraries
- ✓ Customized solutions for complex tasks
- ✓ Transparent pricing before purchase
- ✓ Privacy-first data handling
- ✓ Reusable templates with composition
