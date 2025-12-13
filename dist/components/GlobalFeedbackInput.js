import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { useStore } from '../state.js';
export function GlobalFeedbackInput({ onSubmit, onCancel }) {
    const [value, setValue] = useState('');
    const globalFeedback = useStore((s) => s.globalFeedback);
    const handleSubmit = () => {
        if (value.trim()) {
            onSubmit(value.trim());
            setValue('');
        }
    };
    return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { bold: true, children: "Global Feedback" }), _jsx(Text, { dimColor: true, children: " (applies to all cards in next refinement)" })] }), globalFeedback.length > 0 && (_jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { dimColor: true, children: "Queued:" }), globalFeedback.map((fb, i) => (_jsx(Box, { marginLeft: 1, children: _jsxs(Text, { dimColor: true, children: ["\u2022 ", fb] }) }, i)))] })), _jsxs(Box, { children: [_jsx(Text, { color: "cyan", children: "\u25B8 " }), _jsx(TextInput, { value: value, onChange: setValue, onSubmit: handleSubmit, placeholder: "e.g., make cards more concise..." })] }), _jsx(Box, { marginTop: 1, children: _jsx(Text, { dimColor: true, children: "[Enter] Add to queue  [Esc] Done" }) })] }));
}
