import React, { useCallback } from 'react';
import { useInput, useApp } from 'ink';
import { Layout } from './components/Layout.js';
import { useStore } from './state.js';

interface AppProps {
  onExport: () => Promise<void>;
  onFeedback: (cardId: string, feedback: string) => Promise<void>;
}

export function App({ onExport, onFeedback }: AppProps) {
  const { exit } = useApp();

  const focusedPane = useStore((s) => s.focusedPane);
  const cardPaneView = useStore((s) => s.cardPaneView);
  const togglePane = useStore((s) => s.togglePane);
  const setCardPaneView = useStore((s) => s.setCardPaneView);
  const selectNextCard = useStore((s) => s.selectNextCard);
  const selectPrevCard = useStore((s) => s.selectPrevCard);
  const updateCardStatus = useStore((s) => s.updateCardStatus);
  const getSelectedCard = useStore((s) => s.getSelectedCard);
  const addCardFeedback = useStore((s) => s.addCardFeedback);
  const addGlobalFeedback = useStore((s) => s.addGlobalFeedback);

  const handleFeedbackSubmit = useCallback(
    async (feedback: string) => {
      const card = getSelectedCard();
      if (card) {
        addCardFeedback(card.id, feedback);
        await onFeedback(card.id, feedback);
      }
      setCardPaneView('list');
    },
    [getSelectedCard, addCardFeedback, onFeedback, setCardPaneView]
  );

  const handleFeedbackCancel = useCallback(() => {
    setCardPaneView('list');
  }, [setCardPaneView]);

  const handleGlobalFeedbackSubmit = useCallback(
    (feedback: string) => {
      addGlobalFeedback(feedback);
      // Stay in global feedback mode to allow adding more
    },
    [addGlobalFeedback]
  );

  const handleGlobalFeedbackCancel = useCallback(() => {
    setCardPaneView('list');
  }, [setCardPaneView]);

  useInput((input, key) => {
    // Global keys
    if (input === 'q') {
      exit();
      return;
    }

    if (key.tab) {
      togglePane();
      return;
    }

    // Card pane focused
    if (focusedPane === 'cards') {
      // Feedback modes - handled by TextInput
      if (cardPaneView === 'feedback') {
        if (key.escape) {
          handleFeedbackCancel();
        }
        return;
      }

      if (cardPaneView === 'global-feedback') {
        if (key.escape) {
          handleGlobalFeedbackCancel();
        }
        return;
      }

      // List/detail view navigation
      if (key.upArrow) {
        selectPrevCard();
        return;
      }

      if (key.downArrow) {
        selectNextCard();
        return;
      }

      if (key.return) {
        setCardPaneView(cardPaneView === 'list' ? 'detail' : 'list');
        return;
      }

      if (key.escape && cardPaneView === 'detail') {
        setCardPaneView('list');
        return;
      }

      // Card actions
      const card = getSelectedCard();
      if (!card) return;

      if (input === 'a') {
        updateCardStatus(card.id, 'approved');
        return;
      }

      if (input === 'r') {
        updateCardStatus(card.id, 'rejected');
        return;
      }

      if (input === 'f') {
        setCardPaneView('feedback');
        return;
      }

      if (input === 'g') {
        setCardPaneView('global-feedback');
        return;
      }

      if (input === 'e') {
        onExport();
        return;
      }
    }
  });

  return (
    <Layout
      onFeedbackSubmit={handleFeedbackSubmit}
      onFeedbackCancel={handleFeedbackCancel}
      onGlobalFeedbackSubmit={handleGlobalFeedbackSubmit}
      onGlobalFeedbackCancel={handleGlobalFeedbackCancel}
    />
  );
}
