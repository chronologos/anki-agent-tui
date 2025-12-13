#!/usr/bin/env node
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { render, Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { App } from './app.js';
import { useStore } from './state.js';
import { loadSource } from './utils/source-loader.js';
import { orchestrator } from './agents/orchestrator.js';
import { exportCardsToAnki } from './utils/anki-client.js';
// Parse CLI args
const args = process.argv.slice(2);
const sourceArg = args[0];
/**
 * Source Input Component - shown when no source provided
 */
function SourceInput({ onSubmit }) {
    const [value, setValue] = React.useState('');
    return (_jsxs(Box, { flexDirection: "column", padding: 1, children: [_jsx(Text, { bold: true, children: "Flashcard Factory" }), _jsx(Text, { dimColor: true, children: "Enter source material (text, file path, or URL):" }), _jsxs(Box, { marginTop: 1, children: [_jsx(Text, { color: "cyan", children: "\u25B8 " }), _jsx(TextInput, { value: value, onChange: setValue, onSubmit: () => value.trim() && onSubmit(value.trim()), placeholder: "Paste text, enter file path, or URL..." })] })] }));
}
/**
 * Main entry point
 */
async function main() {
    const store = useStore.getState();
    // Handle export - batch create approved cards in Anki
    const handleExport = async () => {
        const approved = store.getApprovedCards();
        if (approved.length === 0) {
            store.addActivity('card-creator', 'No approved cards to export', 'warn');
            return;
        }
        store.addActivity('card-creator', `Exporting ${approved.length} cards to Anki...`, 'info');
        try {
            const result = await exportCardsToAnki(approved, 'Flashcard Factory', // Default deck name
            (msg) => store.addActivity('card-creator', msg, 'info'));
            if (result.failureCount > 0) {
                store.addActivity('card-creator', `Export complete: ${result.successCount} created, ${result.failureCount} failed`, 'warn');
            }
            else {
                store.addActivity('card-creator', `Export complete: ${result.successCount} cards created`, 'success');
            }
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            store.addActivity('card-creator', `Export failed: ${message}`, 'error');
        }
    };
    // Handle user feedback
    const handleFeedback = async (cardId, feedback) => {
        await orchestrator.handleUserFeedback(cardId, feedback);
    };
    // Start source input or run with provided source
    const startWithSource = async (sourceInput) => {
        try {
            const source = await loadSource(sourceInput);
            store.setSource(source);
            store.addActivity('card-creator', `Loaded source: ${source.type} (${source.content.length} chars)`, 'info');
            // Start the pipeline
            await orchestrator.runPipeline(source);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            store.addActivity('card-creator', `Failed to load source: ${message}`, 'error');
        }
    };
    // If source provided as arg, start directly
    if (sourceArg) {
        // Render the app
        const { waitUntilExit } = render(_jsx(App, { onExport: handleExport, onFeedback: handleFeedback }));
        // Start pipeline in background
        startWithSource(sourceArg);
        await waitUntilExit();
    }
    else {
        // Show source input first
        let submitted = false;
        const { unmount, waitUntilExit } = render(_jsx(SourceInputWrapper, { onSubmit: (source) => {
                if (submitted)
                    return;
                submitted = true;
                unmount();
                // Re-render with main app
                const { waitUntilExit: waitApp } = render(_jsx(App, { onExport: handleExport, onFeedback: handleFeedback }));
                startWithSource(source);
                waitApp();
            } }));
        await waitUntilExit();
    }
}
function SourceInputWrapper({ onSubmit }) {
    return _jsx(SourceInput, { onSubmit: onSubmit });
}
main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
