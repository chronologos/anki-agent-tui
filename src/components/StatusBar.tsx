import React from 'react';
import { Box, Text } from 'ink';
import { useStore } from '../state.js';

const KEYBINDS = {
  activity: '[Tab] Switch pane  [q] Quit',
  cards: {
    list: '[Tab] Pane  [↑↓] Nav  [a] Approve  [r] Reject  [f] Card feedback  [g] Global feedback  [e] Export  [q] Quit',
    detail: '[Esc] Back  [a] Approve  [r] Reject  [f] Feedback',
    feedback: '[Enter] Submit  [Esc] Cancel',
    'global-feedback': '[Enter] Add to queue  [Esc] Done',
  },
};

export function StatusBar() {
  const focusedPane = useStore((s) => s.focusedPane);
  const cardPaneView = useStore((s) => s.cardPaneView);
  const stage = useStore((s) => s.stage);
  const iteration = useStore((s) => s.iteration);

  let keybindText: string;
  if (focusedPane === 'activity') {
    keybindText = KEYBINDS.activity;
  } else {
    keybindText = KEYBINDS.cards[cardPaneView] ?? KEYBINDS.cards.list;
  }

  return (
    <Box borderStyle="single" borderTop borderBottom={false} borderLeft={false} borderRight={false} paddingX={1}>
      <Box flexGrow={1}>
        <Text dimColor>{keybindText}</Text>
      </Box>
      <Box>
        <Text dimColor>
          {stage !== 'idle' && stage !== 'complete' && `[${stage}] `}
          {iteration > 0 && `iter ${iteration}/3`}
        </Text>
      </Box>
    </Box>
  );
}
