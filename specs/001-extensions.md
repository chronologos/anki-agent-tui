# Future Extensions

Ideas and enhancements for future iterations.

## Agent Pipeline

- [ ] **Parallel validation**: Run all 4 validators concurrently instead of sequentially (trade-off: less coherent feedback)
- [ ] **Smart retry**: Only re-run validators that found issues in previous iteration
- [ ] **Confidence scores**: Have validators return confidence levels, not just pass/fail
- [ ] **Agent memory**: Allow agents to remember decisions across iterations

## UI Enhancements

- [ ] **Diff view**: Show before/after when cards are refined
- [ ] **Batch operations**: Select multiple cards for approve/reject
- [ ] **Search/filter**: Filter cards by status, tags, or text
- [ ] **Undo/redo**: Track card history for reverting changes
- [ ] **Progress bar**: Visual indicator for pipeline progress

## Input Sources

- [ ] **Clipboard**: Paste from clipboard directly
- [ ] **PDF support**: Extract text from PDF documents
- [ ] **Markdown parsing**: Better handling of markdown source files
- [ ] **Multiple sources**: Combine multiple inputs into one session

## Anki Integration

- [ ] **Deck picker**: Let user choose target deck interactively
- [ ] **Tag suggestions**: Auto-suggest tags based on content
- [ ] **Duplicate detection**: Check for similar existing cards
- [ ] **Preview in Anki**: Open preview in Anki before batch create

## Export Options

- [ ] **Export to file**: Save cards as JSON/CSV for manual import
- [ ] **Template support**: Support different note types beyond Cloze
- [ ] **Batch size control**: Configure how many cards per batch

## Configuration

- [ ] **Config file**: `.flashcard-factory.json` for defaults
- [ ] **Model selection**: Choose Claude model for each agent
- [ ] **Custom prompts**: Override default agent prompts
- [ ] **Keybind customization**: User-defined keyboard shortcuts
