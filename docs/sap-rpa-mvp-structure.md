# SAP Web GUI RPA MVP Project Structure

## Goal

This MVP structure is designed for:

- SAP Web GUI automation with Playwright
- LLM-based page understanding and action planning
- Knowledge base retrieval
- Human approval before risky execution
- Controlled standard-action execution

The main design choice is:

- Keep the executor simple and safe
- Keep the planner structured
- Keep knowledge explicit and versioned

## Recommended Tech Stack

- Language: TypeScript
- Runtime: Node.js
- Automation: Playwright
- API layer: Fastify or Express
- Database: PostgreSQL
- Vector extension: pgvector
- Frontend: React
- Knowledge files: JSON, YAML, Markdown

## Recommended Repository Layout

```text
sap-rpa-mvp/
  apps/
    api/
      src/
        server.ts
        routes/
          tasks.ts
          approvals.ts
          knowledge.ts
          executions.ts
        controllers/
        services/
        middleware/
        types/
      package.json
    web/
      src/
        pages/
        components/
        hooks/
        services/
        types/
      package.json
    worker/
      src/
        jobs/
        queues/
        runners/
      package.json

  packages/
    agent-core/
      src/
        orchestrator/
        planner/
        validator/
        prompts/
        types/
    executor-playwright/
      src/
        browser/
        actions/
        inspectors/
        locators/
        recovery/
        types/
    knowledge-core/
      src/
        retrieval/
        ranking/
        matching/
        embeddings/
        repositories/
        types/
    protocol/
      src/
        action-schema.ts
        risk-policy.ts
        approval-schema.ts
        plan-schema.ts
    shared/
      src/
        logger/
        config/
        db/
        errors/
        utils/

  knowledge/
    transactions/
    screens/
    fields/
    errors/
    sop/
    examples/

  database/
    migrations/
    seeds/
    views/

  scripts/
    import-knowledge.ts
    embed-documents.ts
    backfill-signatures.ts

  docs/
    architecture/
    decisions/

  .env.example
  package.json
  pnpm-workspace.yaml
  tsconfig.base.json
  README.md
```

## Minimal Repository Layout

If you want a lighter MVP first, use this:

```text
sap-rpa-mvp/
  src/
    api/
    agent/
    executor/
    knowledge/
    protocol/
    shared/
  knowledge/
  database/
  scripts/
  package.json
```

This is enough for:

- 1 API service
- 1 Playwright executor
- 1 planner
- 1 knowledge retriever
- 1 approval flow

## Module Responsibilities

### 1. `apps/api`

Responsibilities:

- Receive task submission
- Start orchestration
- Expose approval endpoints
- Query task and execution history
- Provide knowledge query endpoints for debugging

Suggested APIs:

- `POST /tasks`
- `GET /tasks/:id`
- `POST /tasks/:id/inspect`
- `POST /tasks/:id/plan`
- `POST /approvals/:id/approve`
- `POST /approvals/:id/reject`
- `GET /executions/:id`

### 2. `apps/web`

Responsibilities:

- Show current task and current page understanding
- Show evidence retrieved from KB
- Show suggested actions
- Let operator approve or edit parameters
- Show screenshots and logs

Suggested pages:

- Task creation page
- Current task detail page
- Approval panel
- Execution replay page
- Knowledge debug page

### 3. `apps/worker`

Responsibilities:

- Execute background jobs
- Run page inspection and retrieval in queue
- Process embeddings and knowledge imports
- Retry long-running orchestration safely

This is useful when:

- Multiple users run tasks at the same time
- Embedding and imports should not block API requests

### 4. `packages/agent-core`

Responsibilities:

- Implement orchestration logic
- Build prompts for LLM calls
- Pack context from page snapshot and KB evidence
- Normalize model output into standard action plan
- Trigger validation and approval

Suggested submodules:

- `orchestrator/`
  - full workflow
- `planner/`
  - page-aware action proposal
- `validator/`
  - whitelist and parameter checks
- `prompts/`
  - prompt templates
- `types/`
  - plan, screen snapshot, approval request

### 5. `packages/executor-playwright`

Responsibilities:

- Manage browser session
- Login to SAP Web GUI
- Inspect page state
- Execute only approved actions
- Capture screenshots and status bar messages

Suggested submodules:

- `browser/`
  - context, page, session
- `actions/`
  - open_tcode, fill_field, save
- `inspectors/`
  - title, labels, buttons, table, popup
- `locators/`
  - SAP-specific locator strategies
- `recovery/`
  - retry, popup handling, mismatch stop

### 6. `packages/knowledge-core`

Responsibilities:

- Match current page to candidate screen signatures
- Query structured knowledge
- Query vectorized document chunks
- Merge and rank evidence for planner

Suggested submodules:

- `matching/`
  - screen signature scoring
- `retrieval/`
  - field, error, SOP retrieval
- `ranking/`
  - evidence ranking
- `embeddings/`
  - vector generation and update
- `repositories/`
  - DB and file access

### 7. `packages/protocol`

Responsibilities:

- Define standard action names
- Define risk levels
- Define approval rules
- Define JSON schemas for action plans

This package is critical because:

- It decouples planning from execution
- It lets new tcode flows reuse the same action vocabulary

### 8. `packages/shared`

Responsibilities:

- Shared logging
- Environment configuration
- DB clients
- Common error handling
- Utility methods

## Knowledge Folder Design

Suggested contents:

```text
knowledge/
  transactions/
    me51n.json
    va01.json
  screens/
    me51n_header.json
    me51n_item_grid.json
  fields/
    me51n_fields.json
  errors/
    common-errors.yaml
    me51n-errors.yaml
  sop/
    create-pr.md
    create-sales-order.md
  examples/
    successful-runs.jsonl
    failed-runs.jsonl
```

Use this folder for:

- manual maintenance
- code review
- version control
- quick KB bootstrapping before full admin UI is ready

## Database Scope For MVP

Recommended minimum tables:

- `kb_transactions`
- `kb_screens`
- `kb_fields`
- `kb_error_patterns`
- `kb_documents`
- `kb_document_chunks`
- `run_executions`
- `run_step_logs`
- `approval_records`

## First Build Order

Implement in this order:

1. `protocol`
   - define standard actions first
2. `executor-playwright`
   - login, inspect_page, fill_field, save, read_status_bar
3. `knowledge-core`
   - structured retrieval before vector retrieval
4. `agent-core`
   - planner returns normalized action list
5. `api`
   - expose task and approval endpoints
6. `web`
   - minimal approval and replay UI

## MVP Feature Scope

Recommended MVP scope:

- Support 1 target tcode
- Support page inspection
- Support structured KB retrieval
- Support 1 LLM planning path
- Support human approval before save
- Support screenshot and audit logs

Do not include in first MVP:

- autonomous multi-step agent loops without approval
- many tcodes at once
- advanced self-healing locators
- full KB authoring platform

## Suggested Development Milestones

### Milestone 1: Execution Base

Deliverables:

- Playwright login
- page inspector
- open_tcode
- fill_field
- save
- read_status_bar

### Milestone 2: Knowledge Base

Deliverables:

- transaction, screen, field, error schemas
- knowledge import script
- screen signature matching

### Milestone 3: Planning and Approval

Deliverables:

- LLM prompt pipeline
- normalized action plan
- risk classification
- approval workflow

### Milestone 4: End-to-End Demo

Deliverables:

- one end-to-end task flow
- replayable logs
- screenshots
- operator approval panel

## Suggested Team Split

- Backend engineer
  - API, orchestration, DB
- Automation engineer
  - Playwright executor, page inspection
- Frontend engineer
  - approval UI, logs UI
- SAP SME
  - tcode rules, screen mapping, SOP
- AI engineer
  - prompts, RAG, retrieval quality

## Language Recommendation

Use these languages and formats:

- `TypeScript`
  - main implementation language
- `SQL`
  - database schema and retrieval
- `JSON / YAML`
  - knowledge and rule definitions
- `Markdown`
  - SOP and manual knowledge source
- `Python`
  - optional for offline import and data processing

## Final Recommendation

For your first implementation:

- Use `TypeScript` as the main language
- Use `Playwright` for execution
- Use `PostgreSQL + pgvector` for KB and logs
- Use `JSON / YAML / Markdown` for maintainable knowledge inputs
- Keep human approval in the loop from day one

