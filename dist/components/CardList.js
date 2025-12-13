import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { useStore } from '../state.js';
const STATUS_ICONS = {
    pending: '○',
    passed: '✓',
    issues: '⚠',
    approved: '★',
    rejected: '✗',
};
const STATUS_COLORS = {
    pending: 'gray',
    passed: 'green',
    issues: 'yellow',
    approved: 'cyan',
    rejected: 'red',
};
export function CardList() {
    const cards = useStore((s) => s.cards);
    const selectedIndex = useStore((s) => s.selectedIndex);
    if (cards.length === 0) {
        return _jsx(Text, { dimColor: true, children: "No cards yet..." });
    }
    // Truncate card text for list view
    const truncate = (text, maxLen = 50) => {
        if (text.length <= maxLen)
            return text;
        return text.slice(0, maxLen) + '...';
    };
    return (_jsx(Box, { flexDirection: "column", children: cards.map((card, index) => {
            const isSelected = index === selectedIndex;
            const icon = STATUS_ICONS[card.status];
            const color = STATUS_COLORS[card.status];
            return (_jsxs(Box, { children: [_jsx(Text, { color: isSelected ? 'cyan' : undefined, bold: isSelected, children: isSelected ? '▸ ' : '  ' }), _jsxs(Text, { color: color, children: [icon, " "] }), _jsxs(Text, { color: isSelected ? 'cyan' : undefined, children: ["[", index + 1, "] ", truncate(card.text)] })] }, card.id));
        }) }));
}
