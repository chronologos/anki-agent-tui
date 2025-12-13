# Anki Agent TUI

A two-pane terminal UI for creating high-quality Anki flashcards with multi-agent validation.

![Pipeline](https://img.shields.io/badge/pipeline-CardCreator→FactChecker→ReadbackTester→QualityAuditor→StyleChecker-blue)

## Features

- **Multi-agent validation**: Cards pass through fact-checking, readback testing, quality auditing, and style checking
- **Natural language feedback**: Press `f` to refine a single card, `g` for batch feedback
- **Multiple input types**: Text, local files, or URLs
- **Direct Anki export**: Batch export approved cards via AnkiConnect

## Install

```bash
pnpm install
```

## Usage

```bash
export ANTHROPIC_API_KEY=your-key

# Run with source material
pnpm dev "Your text content here"
pnpm dev ./notes.md
pnpm dev https://example.com/article

# Or run interactively
pnpm dev
```

**Requirements**: Anki running with [AnkiConnect](https://ankiweb.net/shared/info/2055492159) addon for export.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `↑/↓` | Navigate cards |
| `a` | Approve card |
| `r` | Reject card |
| `f` | Card feedback (immediate) |
| `g` | Global feedback (batch) |
| `e` | Export to Anki |
| `q` | Quit |

## Development

```bash
pnpm check      # Type-check and lint
pnpm check:fix  # Auto-fix style issues
pnpm test       # Run tests
```

## License

MIT
