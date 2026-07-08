# SAP Web GUI RPA MVP Architecture

## MVP Goal

This MVP focuses on one practical end-to-end flow:

- inspect current SAP Web GUI page
- retrieve related knowledge
- ask LLM to propose normalized actions
- require human approval for risky actions
- execute approved actions with Playwright

The MVP intentionally supports:

- 1 target tcode
- a small standard action set
- one approval flow
- one page inspection pipeline

## MVP Architecture Diagram

```text
┌─────────────────────────────────────────────────────┐
│                     用户 / 操作员                    │
│        输入任务、查看 AI 建议、确认是否执行           │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│                 简单前端 / 审批页面                  │
│  - 输入任务                                           │
│  - 展示当前页面识别结果                               │
│  - 展示推荐动作                                       │
│  - 人工确认高风险动作                                 │
└─────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│                Orchestrator 编排服务                 │
│                                                     │
│  1. 收任务                                           │
│  2. 调 inspect_page                                  │
│  3. 查知识库                                         │
│  4. 调 LLM 出标准动作计划                            │
│  5. 校验动作                                         │
│  6. 等人工确认                                       │
│  7. 调执行器执行                                     │
│  8. 记录日志                                         │
└─────────────────────────────────────────────────────┘
          │                    │                    │
          ▼                    ▼                    ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ 页面探查器        │  │ 知识库检索服务    │  │ LLM Planner       │
│ Inspector        │  │ Retriever        │  │                  │
│                  │  │                  │  │ - 理解任务         │
│ - 读标题          │  │ - 查 transaction │  │ - 判断当前页面     │
│ - 读字段标签      │  │ - 查 screen      │  │ - 生成动作计划     │
│ - 读按钮          │  │ - 查 field       │  │ - 输出标准 JSON    │
│ - 读状态栏        │  │ - 查 SOP         │  │                    │
└──────────────────┘  └──────────────────┘  └──────────────────┘
                                             │
                                             ▼
                                  ┌──────────────────┐
                                  │ 协议校验器        │
                                  │ Validator        │
                                  │                  │
                                  │ - 动作白名单      │
                                  │ - 参数结构校验    │
                                  │ - 风险判断        │
                                  └──────────────────┘
                                             │
                                             ▼
                                  ┌──────────────────┐
                                  │ Playwright 执行器 │
                                  │ Executor         │
                                  │                  │
                                  │ - open_tcode     │
                                  │ - fill_field     │
                                  │ - press_enter    │
                                  │ - save           │
                                  │ - read_status_bar│
                                  └──────────────────┘
                                             │
                                             ▼
                                  ┌──────────────────┐
                                  │ SAP Web GUI      │
                                  └──────────────────┘

                         ▲
                         │
┌─────────────────────────────────────────────────────┐
│                   MVP 数据与知识层                   │
│                                                     │
│ 1. 结构化知识库                                      │
│    - transaction                                     │
│    - screen                                          │
│    - field                                           │
│    - error                                           │
│                                                     │
│ 2. 文档知识库                                        │
│    - 1~2 篇 SOP Markdown                             │
│                                                     │
│ 3. 审计日志                                          │
│    - 页面快照                                        │
│    - 动作计划                                        │
│    - 审批记录                                        │
│    - 执行结果                                        │
└─────────────────────────────────────────────────────┘
```

## MVP Scope

Included:

- one target tcode
- one approval page
- one structured knowledge model
- one planner output schema
- one controlled Playwright executor

Not included:

- autonomous multi-agent execution
- many tcodes at the same time
- advanced locator self-healing
- full knowledge authoring platform

## MVP Standard Actions

Recommended first action set:

- `inspect_page`
- `open_tcode`
- `fill_field`
- `press_enter`
- `save`
- `read_status_bar`

## MVP Flow

```text
用户提任务
  -> 探查当前页面
  -> 匹配当前 screen
  -> 检索相关字段/规则/SOP
  -> LLM 生成标准动作
  -> 人工确认
  -> Playwright 执行
  -> 读取状态栏
  -> 记录日志
```

## Design Principles

- planner proposes actions, but does not execute them
- executor only accepts approved standard actions
- risky actions require human approval
- page inspection runs before important decisions
- logs must preserve inputs, plan, approval, and result

