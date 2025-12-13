import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { useStore } from '../state.js';
export function FeedbackInput({ onSubmit, onCancel }) {
    const [value, setValue] = useState('');
    const card = useStore((s) => s.getSelectedCard());
    const handleSubmit = () => {
        if (value.trim()) {
            onSubmit(value.trim());
            setValue('');
        }
    };
    return (_jsxs(Box, { flexDirection: "column", children: [_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { bold: true, children: ["Feedback for Card ", useStore.getState().selectedIndex + 1, ":"] }) }), card && (_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { dimColor: true, children: [card.text.slice(0, 80), "..."] }) })), _jsxs(Box, { children: [_jsx(Text, { color: "cyan", children: "\u25B8 " }), _jsx(TextInput, { value: value, onChange: setValue, onSubmit: handleSubmit, placeholder: "Enter natural language feedback..." })] }), _jsx(Box, { marginTop: 1, children: _jsx(Text, { dimColor: true, children: "[Enter] Submit  [Esc] Cancel" }) })] }));
}
