import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { useStore } from '../state.js';
const LEVEL_COLORS = {
    info: 'blue',
    warn: 'yellow',
    error: 'red',
    success: 'green',
};
const LEVEL_ICONS = {
    info: '•',
    warn: '⚠',
    error: '✗',
    success: '✓',
};
export function ActivityPane() {
    const activities = useStore((s) => s.activities);
    const activeAgents = useStore((s) => s.activeAgents);
    const focusedPane = useStore((s) => s.focusedPane);
    const isFocused = focusedPane === 'activity';
    // Show last 20 activities
    const recentActivities = activities.slice(-20);
    return (_jsxs(Box, { flexDirection: "column", borderStyle: "single", borderColor: isFocused ? 'cyan' : undefined, width: "40%", padding: 1, children: [_jsxs(Box, { marginBottom: 1, children: [_jsx(Text, { bold: true, color: isFocused ? 'cyan' : undefined, children: "Agent Activity" }), activeAgents.size > 0 && (_jsxs(Text, { dimColor: true, children: [" (", Array.from(activeAgents).join(', '), ")"] }))] }), _jsx(Box, { flexDirection: "column", flexGrow: 1, children: recentActivities.length === 0 ? (_jsx(Text, { dimColor: true, children: "No activity yet..." })) : (recentActivities.map((activity) => (_jsxs(Box, { children: [_jsxs(Text, { color: LEVEL_COLORS[activity.level], children: [LEVEL_ICONS[activity.level], ' '] }), _jsxs(Text, { dimColor: true, children: ["[", activity.agent, "] "] }), _jsx(Text, { children: activity.message })] }, activity.id)))) })] }));
}
