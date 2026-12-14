# Mermaid in MarkDown Buddy

MarkDown Buddy runs Mermaid 11 locally, but before rendering it checks each ` ```mermaid ` block with its own validation. **A block that fails the check is removed without an error message**, so the diagram simply disappears. Every Mermaid block you write must pass all rules below.

## Rules

1. **The first line names the diagram type.** It must contain one of: `flowchart`, `graph`, `sequenceDiagram`, `classDiagram`, `stateDiagram` (also `stateDiagram-v2`), `erDiagram`, `gantt`, `pie`, `gitGraph`, `journey`, `mindmap`, `timeline`, `quadrantChart`, `requirementDiagram`.
   - No `%%{init: ...}%%` directive and no `---` title block before it.
   - Other types (`xychart-beta`, `sankey-beta`, `block-beta`, `packet-beta`, `architecture-beta`, `kanban`, `C4Context`, ...) never render. Use a supported type or PlantUML instead.
2. **The block must contain `-->` or `[`** (also accepted: `>>`, `::`, `subgraph`). Flowcharts, sequence and state diagrams usually do. For every other type, add the comment line `%% [diagram]` directly after the first line. Mermaid ignores comments, and this makes the block pass.
3. **No `<` anywhere**, except in `<br/>` line breaks inside labels. This rules out HTML in labels (`<b>`, `<i>`) and arrows such as `<|--`, `<-->` or `<<interface>>` when the block has no `<br/>`. Write the relationship the other way round (`Duck --|> Animal`) instead.
4. **Not too short and not plain text only.** A block needs at least some Mermaid syntax characters (`[ ] ( ) { } > = | # *`) or more than about 100 characters. A tiny pie chart with only quotes and colons fails; the `%% [diagram]` comment from rule 2 fixes that too.
5. Keep it below 10,000 characters.

## Style tips

- Prefer `flowchart LR` for process flows on slides (16:9 is wide), `flowchart TD` for hierarchies.
- Keep labels short; use `<br/>` for a second line: `A["Validate<br/>input"]`.
- Quote labels that contain special characters: `A["Step (optional)"]`.
- Up to about 12 nodes per diagram for slides. Split bigger diagrams into several sections.
- Do not set colors or themes; the app switches between light and dark automatically.

## Templates that pass

### Flowchart

```mermaid
flowchart LR
  A[Request] --> B{Valid?}
  B -->|yes| C[Process]
  B -->|no| D[Reject]
  C --> E[Done]
```

### Sequence diagram

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant S as Server
  U->>A: Open folder
  A->>S: Fetch config
  S-->>A: config.json
  A-->>U: Render document
```

### State diagram

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Review: submit
  Review --> Draft: changes requested
  Review --> Published: approve
  Published --> [*]
```

### Class diagram

```mermaid
classDiagram
  %% [diagram]
  class Document {
    +string path
    +render()
  }
  class Slide {
    +int index
  }
  Document "1" --> "*" Slide : splits into
```

### Entity relationship diagram

```mermaid
erDiagram
  %% [diagram]
  CUSTOMER ||--o{ ORDER : places
  ORDER ||--|{ LINE_ITEM : contains
  CUSTOMER {
    string name
    string email
  }
```

### Gantt chart

```mermaid
gantt
  %% [diagram]
  title Release plan
  dateFormat YYYY-MM-DD
  section Build
  Implementation :a1, 2026-01-05, 14d
  Tests          :a2, after a1, 5d
  section Ship
  Release        :milestone, 2026-01-26, 0d
```

### Pie chart

```mermaid
pie title Time spent
  %% [diagram]
  "Writing" : 45
  "Review" : 30
  "Meetings" : 25
```

### Timeline

```mermaid
timeline
  %% [diagram]
  title Project history
  2024 : Idea
  2025 : First release
  2026 : Presentation mode
```

### Mindmap

```mermaid
mindmap
  root((Docs))
    %% [diagram]
    Guides
    Reference
    Decisions
```
