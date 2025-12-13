import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { useStore } from '../state.js';
import { CardList } from './CardList.js';
import { CardDetail } from './CardDetail.js';
import { FeedbackInput } from './FeedbackInput.js';
import { GlobalFeedbackInput } from './GlobalFeedbackInput.js';
export function CardPane({ onFeedbackSubmit, onFeedbackCancel, onGlobalFeedbackSubmit, onGlobalFeedbackCancel }) {
    const focusedPane = useStore((s) => s.focusedPane);
    const cardPaneView = useStore((s) => s.cardPaneView);
    const cards = useStore((s) => s.cards);
    const isFocused = focusedPane === 'cards';
    const approvedCount = cards.filter((c) => c.status === 'approved').length;
    const totalCount = cards.length;
    return (_jsxs(Box, { flexDirection: "column", borderStyle: "single", borderColor: isFocused ? 'cyan' : undefined, width: "60%", padding: 1, children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { bold: true, color: isFocused ? 'cyan' : undefined, children: "Cards" }), totalCount > 0 && (_jsxs(Text, { dimColor: true, children: [' ', "(", approvedCount, "/", totalCount, " approved)"] }))] }), _jsxs(Box, { flexDirection: "column", flexGrow: 1, children: [cardPaneView === 'list' && _jsx(CardList, {}), cardPaneView === 'detail' && _jsx(CardDetail, {}), cardPaneView === 'feedback' && (_jsx(FeedbackInput, { onSubmit: onFeedbackSubmit, onCancel: onFeedbackCancel })), cardPaneView === 'global-feedback' && (_jsx(GlobalFeedbackInput, { onSubmit: onGlobalFeedbackSubmit, onCancel: onGlobalFeedbackCancel }))] })] }));
}
