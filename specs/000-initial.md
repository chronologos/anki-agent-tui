# Flashcard Factory: Initial Specification

> A two-pane Ink CLI for creating high-quality Anki flashcards with multi-agent validation and real-time user feedback.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                      Flashcard Factory                              │
├─────────────────────────────────┬───────────────────────────────────┤
│  AGENT ACTIVITY (Left 40%)      │  CARD PREVIEW (Right 60%)         │
│                                 │                                   │
│  ▸ CardCreator                  │  [1] ○ What is {{c1::spaced...    │
│    Creating cards from source   │  [2] ○ Define {{c1::active...    │
│    ├─ Extracted 5 concepts      │  [3] ○ The {{c1::forgetting...   │
│    └─ Generated 8 cards         │                                   │
│                                 │  ─────────────────────────────────│
│  ▸ FactChecker                  │  SELECTED: Card 1                 │
│    Verifying accuracy...        │                                   │
│    └─ All facts verified ✓      │  Q: What is {{c1::spaced rep}}?   │
│                                 │  A: A learning technique...       │
│  ▸ ReadbackTester               │                                   │
│    Testing precision...         │  Tags: #learning #memory          │
│    └─ Card 4: multiple answers  │                                   │
│                                 │  [f] Feedback  [a] Approve        │
└─────────────────────────────────┴───────────────────────────────────┘
  [Tab] Switch pane  [↑↓] Navigate  [Enter] Detail  [e] Export  [q] Quit
```

## Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Input types | Text, file, URL | All three supported |
| Anki sync | Batch at end | Not per-card |
| Agent pipeline | Sequential | More coherent feedback |
| Feedback style | Natural language | Agent interprets |
| State management | Zustand | Simple, React-friendly |
| UI framework | Ink 5 | Modern React CLI |

## File Structure

```
anki-agent/
├── specs/
│   └── 000-initial.md          # This file
├── src/
│   ├── index.tsx               # CLI entry, arg parsing
│   ├── app.tsx                 # Main Ink app, two-pane layout
│   ├── state.ts                # Zustand store for app state
│   ├── types.ts                # Shared TypeScript types
│   │
│   ├── agents/
│   │   ├── orchestrator.ts     # Pipeline coordination
│   │   ├── card-creator.ts     # Drafts cards from source
│   │   └── card-refiner.ts     # Refines cards based on feedback
│   │
│   ├── components/
│   │   ├── Layout.tsx          # Two-pane flexbox container
│   │   ├── ActivityPane.tsx    # Left pane - agent logs
│   │   ├── CardPane.tsx        # Right pane - card list + detail
│   │   ├── CardList.tsx        # Scrollable card list
│   │   ├── CardDetail.tsx      # Selected card expanded view
│   │   ├── FeedbackInput.tsx   # Natural language feedback box
│   │   └── StatusBar.tsx       # Bottom keybind hints
│   │
│   └── utils/
│       ├── source-loader.ts    # Load from text/file/URL
│       └── anki-client.ts      # MCP tool wrappers
│
├── package.json
└── tsconfig.json
```

## Agent Pipeline (Sequential)

```
1. CardCreator
   └─ Drafts initial cards using analytical lenses
        ↓
2. FactChecker (anki-fact-checker subagent)
   └─ Verifies technical accuracy
        ↓
3. ReadbackTester (anki-readback-tester subagent)
   └─ Tests precision - exactly one answer fits
        ↓
4. QualityAuditor (anki-quality-auditor subagent)
   └─ Checks cognitive effectiveness
        ↓
5. StyleChecker (anki-style-checker subagent)
   └─ Suggests formatting/phrasing improvements
        ↓
[If issues found and iteration < 3]
        ↓
6. CardRefiner
   └─ Applies fixes based on agent feedback + user feedback
   └─ Loop back to step 2
```

## State Model

```typescript
interface AppState {
  // Source
  source: { type: 'text' | 'file' | 'url'; content: string } | null;

  // Cards
  cards: FlashCard[];
  selectedIndex: number;

  // Pipeline
  stage: 'idle' | 'drafting' | 'validating' | 'refining' | 'complete';
  iteration: number;  // 1-3

  // Agents
  activities: Activity[];
  activeAgents: string[];

  // UI
  focusedPane: 'activity' | 'cards';
  feedbackMode: boolean;
}

interface FlashCard {
  id: string;
  type: 'Cloze';
  text: string;
  extra?: string;
  tags: string[];
  status: 'pending' | 'passed' | 'issues' | 'approved' | 'rejected';
  issues: Issue[];
  feedback: string[];  // User feedback history
}

interface Issue {
  agent: string;
  severity: 'error' | 'warning' | 'suggestion';
  message: string;
}

interface Activity {
  id: string;
  agent: string;
  message: string;
  level: 'info' | 'warn' | 'error' | 'success';
  cardId?: string;
  timestamp: Date;
}
```

## Keyboard Navigation

| Key | Action |
|-----|--------|
| Tab | Switch pane focus |
| ↑/↓ | Navigate cards |
| Enter | Toggle detail/list view |
| f | Enter feedback mode (natural language) |
| a | Approve selected card |
| r | Reject selected card |
| s | Skip (keep pending) |
| e | Export approved cards to Anki |
| q | Quit |

## Dependencies

```json
{
  "dependencies": {
    "ink": "^5.0.1",
    "ink-text-input": "^6.0.0",
    "react": "^18.3.1",
    "zustand": "^5.0.0",
    "@anthropic-ai/claude-agent-sdk": "latest"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "typescript": "^5.6.3",
    "tsx": "^4.19.2"
  }
}
```

---

## Implementation Status

All phases complete. ✓

### Phase 1: Project Scaffolding ✓
- [x] Initialize package.json with dependencies
- [x] Create tsconfig.json (ES2022, NodeNext, react-jsx)
- [x] Create src/ directory structure
- [x] Create src/types.ts with all interfaces

### Phase 2: State & Utilities ✓
- [x] Implement src/state.ts (Zustand store)
- [x] Create src/utils/source-loader.ts (text/file/URL handling)
- [x] Create src/utils/anki-client.ts (AnkiConnect HTTP client)

### Phase 3: UI Components ✓
- [x] Build src/components/Layout.tsx (two-pane container)
- [x] Build src/components/ActivityPane.tsx (scrollable log)
- [x] Build src/components/CardList.tsx (card list with status icons)
- [x] Build src/components/CardDetail.tsx (expanded view)
- [x] Build src/components/FeedbackInput.tsx (text input)
- [x] Build src/components/GlobalFeedbackInput.tsx (batch feedback)
- [x] Build src/components/StatusBar.tsx (keybind hints)
- [x] Wire up src/components/CardPane.tsx (combines list/detail/feedback)
- [x] Wire up src/app.tsx (main app with keyboard handling)

### Phase 4: Agent Pipeline ✓
- [x] Implement src/agents/card-creator.ts (uses Claude Agent SDK `query()`)
- [x] Implement src/agents/orchestrator.ts (coordinates pipeline with 4 validators)
- [x] Implement src/agents/card-refiner.ts (handles feedback)
- [x] Connect agents to UI state updates (streaming activities)

### Phase 5: Integration ✓
- [x] Wire up src/index.tsx CLI entry point
- [x] Add source input flow (prompt user or accept arg)
- [x] Implement export flow (batch create via AnkiConnect HTTP)
- [ ] End-to-end testing (manual testing done, automated tests pending)
