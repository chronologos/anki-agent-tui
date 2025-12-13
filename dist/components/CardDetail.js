import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { useStore } from '../state.js';
export function CardDetail() {
    const card = useStore((s) => s.getSelectedCard());
    if (!card) {
        return _jsx(Text, { dimColor: true, children: "No card selected" });
    }
    return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { marginBottom: 1, children: [_jsxs(Text, { bold: true, children: ["Card ", useStore.getState().selectedIndex + 1] }), _jsxs(Text, { dimColor: true, children: [" (", card.status, ")"] })] }), _jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { bold: true, children: "Text:" }), _jsx(Text, { children: card.text })] }), card.extra && (_jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { bold: true, children: "Extra:" }), _jsx(Text, { children: card.extra })] })), card.tags.length > 0 && (_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { bold: true, children: "Tags: " }), _jsx(Text, { dimColor: true, children: card.tags.join(', ') })] })), card.issues.length > 0 && (_jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsx(Text, { bold: true, color: "yellow", children: "Issues:" }), card.issues.map((issue) => (_jsx(Box, { marginLeft: 1, children: _jsxs(Text, { color: issue.severity === 'error' ? 'red' : 'yellow', children: ["\u2022 [", issue.agent, "] ", issue.message] }) }, issue.id)))] })), card.feedback.length > 0 && (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { bold: true, children: "Feedback history:" }), card.feedback.map((fb, i) => (_jsx(Box, { marginLeft: 1, children: _jsxs(Text, { dimColor: true, children: ["\u2022 ", fb] }) }, i)))] }))] }));
}
