# Flashcard Factory

A two-pane Ink CLI for creating high-quality Anki flashcards with multi-agent validation.

## Data Flow

```mermaid
flowchart TB
    subgraph Input
        Source[Source Material]
    end

    subgraph Pipeline["Agent Pipeline"]
        CC[CardCreator]
        FC[FactChecker]
        RT[ReadbackTester]
        QA[QualityAuditor]
        SC[StyleChecker]
        CR[CardRefiner]
    end

    subgraph Feedback
        CF["Card Feedback (f)"]
        GF["Global Feedback (g)"]
    end

    subgraph Output
        Cards[Flashcards]
        Anki[Anki Export]
    end

    Source --> CC
    CC --> FC --> RT --> QA --> SC

    SC -->|issues found| CR
    CR -->|iteration < 3| FC

    SC -->|all passed| Cards

    CF -->|immediate| CR
    GF -->|queued for next iteration| CR

    Cards -->|approved| Anki
```

## When Feedback Takes Effect

| Feedback Type | Keybind | When Applied | Scope |
|---------------|---------|--------------|-------|
| **Card Feedback** | `f` | Immediately triggers CardRefiner | Single card |
| **Global Feedback** | `g` | Queued, applied in next refinement iteration | All cards |

### Card Feedback (`f`)
- Select a card → press `f` → type natural language feedback
- CardRefiner processes immediately and updates that card
- Card returns to `pending` status for re-validation

### Global Feedback (`g`)
- Press `g` from card list → type instruction → press Enter to queue
- Add multiple instructions, press Esc when done
- All queued feedback is passed to CardRefiner on next iteration
- Affects all cards being refined in that iteration

## Project Structure

```
src/
├── index.tsx           # CLI entry point
├── app.tsx             # Main app + keyboard handling
├── state.ts            # Zustand store
├── types.ts            # TypeScript interfaces
├── agents/
│   ├── orchestrator.ts # Pipeline coordination
│   ├── card-creator.ts # Drafts cards from source
│   └── card-refiner.ts # Refines based on feedback
├── components/
│   ├── Layout.tsx      # Two-pane container
│   ├── ActivityPane.tsx
│   ├── CardPane.tsx
│   └── ...
└── utils/
    ├── source-loader.ts
    └── anki-client.ts
```

## Commands

```bash
pnpm dev              # Run in development
pnpm dev <source>     # Run with source (file/URL/text)
pnpm build            # Compile TypeScript
```
