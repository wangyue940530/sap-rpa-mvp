# SAP Web GUI RPA System Module Diagram

## Overview

This document describes the target architecture for a SAP Web GUI RPA platform based on:

- Playwright for browser automation
- LLM for intent understanding, reasoning, and action proposal
- Knowledge base for structured rules, SOP, and recovery guidance
- Human approval for risky actions

The core principle is:

- AI inspects the current page
- AI retrieves relevant knowledge
- AI proposes the next normalized actions
- Human confirms risky steps
- Executor performs only approved standard actions

## High-Level Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                         User / Operator                     │
│  Submit task, review page understanding, approve execution  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 Frontend Console / Approval UI              │
│  - Task input                                               │
│  - Current page snapshot                                    │
│  - Retrieved knowledge evidence                             │
│  - Suggested actions                                        │
│  - Approve / reject / edit parameters                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  Agent Orchestrator / Workflow              │
│  Inspect -> Match -> Retrieve -> Plan -> Validate -> Approve│
│  -> Execute -> Re-inspect -> Persist                        │
└─────────────────────────────────────────────────────────────┘
          │                     │                     │
          ▼                     ▼                     ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Page Inspector    │  │ KB Retriever      │  │ Planner Agent     │
│                  │  │                  │  │                  │
│ - Read title      │  │ - Match tcode     │  │ - Understand task │
│ - Read labels     │  │ - Match screen    │  │ - Suggest steps   │
│ - Read buttons    │  │ - Find fields     │  │ - Assign risk     │
│ - Read tables     │  │ - Find errors     │  │ - Explain reason  │
│ - Read status bar │  │ - Retrieve SOP     │  │ - Output JSON     │
└──────────────────┘  └──────────────────┘  └──────────────────┘
          │                     │                     │
          └──────────────┬──────┴──────────────┬──────┘
                         ▼                     ▼
              ┌──────────────────┐   ┌──────────────────┐
              │ Validator         │   │ Approval Gate    │
              │                  │   │                  │
              │ - Whitelist check │   │ - Human approval │
              │ - Args validation │   │ - Edit actions   │
              │ - Page precheck   │   │ - Record decision│
              └──────────────────┘   └──────────────────┘
                         │
                         ▼
              ┌──────────────────────────────────┐
              │       Controlled Executor         │
              │     Playwright Standard Actions   │
              │                                  │
              │ - open_tcode                     │
              │ - fill_field                     │
              │ - set_table_cell                 │
              │ - click_toolbar                  │
              │ - switch_tab                     │
              │ - handle_popup                   │
              │ - read_status_bar                │
              └──────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────────────────┐
              │         SAP Web GUI Browser       │
              └──────────────────────────────────┘

                         ▲
                         │
┌─────────────────────────────────────────────────────────────┐
│                    Knowledge and Data Layer                 │
│  - Structured KB: transaction, screen, field, error, rules │
│  - Document KB: SOP, FAQ, manual, training docs            │
│  - Experience KB: execution history, recovery patterns      │
│  - Vector search: semantic retrieval                        │
│  - Audit logs: screenshots, actions, approvals, status      │
└─────────────────────────────────────────────────────────────┘
```

## Core Modules

### 1. Frontend Console

Responsibilities:

- Accept task input from operator
- Show current page understanding
- Show evidence retrieved from knowledge base
- Show recommended actions and risk level
- Collect human approval or edits

Key screens:

- Task submission
- Current page snapshot
- Suggested action list
- Approval history
- Execution replay

### 2. Agent Orchestrator

Responsibilities:

- Coordinate the end-to-end workflow
- Call page inspection before any decision
- Trigger retrieval based on page snapshot and user goal
- Pass retrieved evidence to the planning model
- Enforce validation and approval gates
- Trigger executor and collect execution result

Suggested steps:

1. Receive user goal
2. Inspect page
3. Match likely screen and tcode
4. Retrieve relevant KB context
5. Ask planner for normalized actions
6. Validate action list
7. Wait for approval if needed
8. Execute one or more actions
9. Re-inspect page
10. Save logs and learning signals

### 3. Page Inspector

Responsibilities:

- Extract a normalized screen snapshot from SAP Web GUI
- Support frame-aware inspection
- Avoid sending full raw DOM to the model by default

Suggested output object:

```json
{
  "url": "https://sap.example.local/gui",
  "title": "Create Purchase Requisition",
  "frame_path": ["mainFrame"],
  "visible_labels": ["Plant", "Purchasing Group", "Material"],
  "visible_buttons": ["Check", "Save", "Back"],
  "table_headers": ["Item", "Material", "Quantity"],
  "status_bar_text": "",
  "dialog_text": null,
  "candidate_fields": [
    {"label": "Plant", "type": "input", "value": ""},
    {"label": "Material", "type": "input", "value": ""}
  ]
}
```

### 4. Knowledge Retriever

Responsibilities:

- Match current screen against structured signatures
- Retrieve field rules, error handling rules, and SOP chunks
- Combine structured filtering and semantic retrieval

Recommended retrieval order:

1. Structured match by title, labels, buttons, headers
2. Candidate screen ranking
3. Field and error rule lookup
4. SOP and FAQ chunk retrieval
5. Pack evidence for planner

### 5. Planner Agent

Responsibilities:

- Understand the user goal
- Understand the current page
- Produce candidate actions in standard format
- Explain why each action is suggested
- Mark risk level and request approval where needed

The planner should not:

- Write free-form Playwright code
- Click arbitrary selectors on its own
- Execute actions directly

### 6. Validator

Responsibilities:

- Ensure the plan uses only allowed action names
- Check required parameters
- Check whether the current page fits action preconditions
- Mark high-risk actions for mandatory approval

### 7. Approval Gate

Responsibilities:

- Pause on medium or high-risk actions
- Show evidence and proposed parameters
- Let operator approve, reject, or edit
- Record approval decisions for audit

Risk recommendations:

- Low: read page, read status, inspect fields
- Medium: fill field, switch tab, navigate within current transaction
- High: save, post, submit, delete, export official result

### 8. Controlled Executor

Responsibilities:

- Translate normalized actions into Playwright operations
- Re-check page state before and after execution
- Return screenshots, status bar text, and execution result

Key rule:

- Executor only accepts approved standard actions

### 9. Knowledge and Data Layer

Recommended data categories:

- Structured KB
  - transactions
  - screens
  - fields
  - action templates
  - error patterns
- Document KB
  - SOP
  - FAQ
  - manuals
  - training documents
- Experience KB
  - successful runs
  - failed runs
  - recovery outcomes
  - page signature refinements

### 10. Audit and Observability

Responsibilities:

- Persist every execution step
- Save screenshots and status bar messages
- Save approved plans and user edits
- Save retrieval evidence used for decisions

Recommended records:

- task id
- user goal
- detected tcode
- screen id
- approved action list
- screenshots
- status bar text
- execution result
- operator identity

## New Tcode Onboarding Path

For a new tcode:

1. Inspect the page
2. Match to candidate screen signatures
3. Retrieve similar SOP and field rules
4. Ask planner to propose normalized actions
5. Require strong human approval in early runs
6. Persist successful patterns
7. Promote validated knowledge into structured KB

This is how the system moves from:

- unknown transaction

to:

- known screen
- known action pattern
- reusable template

## Recommended MVP Scope

Start with:

- 1 high-value tcode
- 1 approval UI
- 1 page inspector
- 1 structured KB model
- 1 planner output schema
- 1 controlled executor

Do not start with:

- a fully autonomous browser agent
- unrestricted DOM reasoning
- auto-save without approval

