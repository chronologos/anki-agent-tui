import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box } from 'ink';
import { ActivityPane } from './ActivityPane.js';
import { CardPane } from './CardPane.js';
import { StatusBar } from './StatusBar.js';
export function Layout({ onFeedbackSubmit, onFeedbackCancel, onGlobalFeedbackSubmit, onGlobalFeedbackCancel }) {
    return (_jsxs(Box, { flexDirection: "column", width: "100%", children: [_jsxs(Box, { flexDirection: "row", height: 20, children: [_jsx(ActivityPane, {}), _jsx(CardPane, { onFeedbackSubmit: onFeedbackSubmit, onFeedbackCancel: onFeedbackCancel, onGlobalFeedbackSubmit: onGlobalFeedbackSubmit, onGlobalFeedbackCancel: onGlobalFeedbackCancel })] }), _jsx(StatusBar, {})] }));
}
