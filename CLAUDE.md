# Flashcard Factory

A two-pane Ink CLI for creating high-quality Anki flashcards with multi-agent validation.

## Quick Start

```bash
# Set API key
export ANTHROPIC_API_KEY=your-key

# Run with source material
pnpm dev "Your text content here"
pnpm dev ./path/to/file.md
pnpm dev https://example.com/article

# Or run interactively (prompts for input)
pnpm dev
```

**Requirements:**
- Anki running with AnkiConnect addon (for export)
- `ANTHROPIC_API_KEY` environment variable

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

## Agent Implementation

All agents use the Claude Agent SDK's `query()` function with structured JSON output:

```typescript
import { query, type SDKResultMessage } from '@anthropic-ai/claude-agent-sdk';

const queryGen = query({
  prompt: "...",
  options: {
    model: 'claude-sonnet-4-20250514',
    permissionMode: 'bypassPermissions',
    allowDangerouslySkipPermissions: true,
    outputFormat: {
      type: 'json_schema',
      schema: { ... }
    },
  },
});

for await (const message of queryGen) {
  if (message.type === 'result' && message.subtype === 'success') {
    const result = message.structured_output;
  }
}
```

### Validators

Each validator runs as a separate `query()` call with its own prompt:

| Validator | Severity | Checks |
|-----------|----------|--------|
| `fact-checker` | error | Technical accuracy |
| `readback-tester` | error | Exactly one answer fits the cloze |
| `quality-auditor` | warning | Tautology, atomicity, effortful recall |
| `style-checker` | suggestion | Cloze placement, HTML formatting |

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

## Keyboard Shortcuts

| Key | Context | Action |
|-----|---------|--------|
| `Tab` | Any | Switch pane focus |
| `↑/↓` | Card list | Navigate cards |
| `Enter` | Card list | Toggle detail view |
| `Esc` | Detail/feedback | Back to list |
| `a` | Cards | Approve selected card |
| `r` | Cards | Reject selected card |
| `f` | Cards | Card-specific feedback |
| `g` | Cards | Global feedback (batch) |
| `e` | Cards | Export approved to Anki |
| `q` | Any | Quit |

## Project Structure

```
src/
├── index.tsx           # CLI entry point
├── app.tsx             # Main app + keyboard handling
├── state.ts            # Zustand store
├── types.ts            # TypeScript interfaces
├── agents/
│   ├── orchestrator.ts # Pipeline coordination (max 3 iterations)
│   ├── card-creator.ts # Drafts cards using analytical lenses
│   └── card-refiner.ts # Refines based on issues + feedback
├── components/
│   ├── Layout.tsx      # Two-pane container
│   ├── ActivityPane.tsx
│   ├── CardPane.tsx
│   ├── CardList.tsx
│   ├── CardDetail.tsx
│   ├── FeedbackInput.tsx
│   ├── GlobalFeedbackInput.tsx
│   └── StatusBar.tsx
└── utils/
    ├── source-loader.ts  # Text/file/URL loading
    └── anki-client.ts    # AnkiConnect HTTP client
```

## Anki Integration

Export uses AnkiConnect (HTTP API on `localhost:8765`):
- Creates deck "Flashcard Factory" if needed
- Batch creates all approved cards
- Cards are Cloze type with Text field

## Commands

```bash
pnpm dev              # Run in development
pnpm dev <source>     # Run with source (file/URL/text)
pnpm build            # Compile TypeScript

# Quality checks
pnpm check            # Type-check and lint
pnpm check:fix        # Auto-fix style issues

# Testing
pnpm test --run --no-color           # Run full test suite
pnpm test --run <path>.test.ts       # Run a single test file
```
