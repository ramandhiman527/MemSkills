# Experiments

## Protocol
Each experiment gets a folder `EXP-###-<slug>/` containing:
```
EXP-###-<slug>/
├── README.md        # question, hypothesis IDs, conditions, metrics, status, result summary
├── config.yaml      # harness + model versions, effort, seeds, task list, memory condition
├── tasks/           # or a pointer to a shared task suite
├── runs/            # raw logs (git-ignored if large; store a summary CSV)
└── results.md       # tables, plots, interpretation, threats to validity
```

## Standard conditions
| Condition | What the agent gets |
|---|---|
| `none` | No AGENTS.md, no memory |
| `flat` | All memory content concatenated into one AGENTS.md |
| `mmm` | MemSkills layout: AGENTS.md + INDEX + on-demand knowledge/episodes + recall/remember skills |

## Planned
| ID | Question | Hypotheses | Phase | Status |
|---|---|---|---|---|
| EXP-001 | Layered vs flat memory: success and tokens | H1 | 3 | planned |
| EXP-002 | Repeat-mistake rate with and without M3 rules | H2 | 3 | planned |
| EXP-003 | Always-loaded size budget sweep | H3 | 3 | planned |
| EXP-004 | Recall backend: grep vs FTS5 vs embeddings | H4 | 4 | planned |
| EXP-005 | Cross-agent memory transfer | H5 | 3 | planned |
| EXP-006 | Model-team routing cost/quality | H6 | 6 | planned |
| EXP-007 | Gated vs ungated promotion | H7 | 5 | planned |

Start a new one by copying `EXP-000-template/`.
