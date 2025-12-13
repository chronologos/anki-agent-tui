import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './state.js';

describe('state', () => {
  beforeEach(() => {
    useStore.getState().reset();
  });

  describe('cards', () => {
    it('adds a card with generated id and pending status', () => {
      const id = useStore.getState().addCard({
        type: 'Cloze',
        text: 'What is {{c1::spaced repetition}}?',
        tags: ['learning'],
      });

      const cards = useStore.getState().cards;
      expect(id).toBeDefined();
      expect(cards).toHaveLength(1);
      expect(cards[0].status).toBe('pending');
      expect(cards[0].issues).toEqual([]);
    });

    it('adds multiple cards', () => {
      const ids = useStore.getState().addCards([
        { type: 'Cloze', text: 'Card 1', tags: [] },
        { type: 'Cloze', text: 'Card 2', tags: [] },
      ]);

      expect(ids).toHaveLength(2);
      expect(useStore.getState().cards).toHaveLength(2);
    });

    it('updates card status', () => {
      const id = useStore.getState().addCard({ type: 'Cloze', text: 'Test', tags: [] });

      useStore.getState().updateCardStatus(id, 'approved');
      expect(useStore.getState().cards[0].status).toBe('approved');
    });

    it('adds issues to a card', () => {
      const id = useStore.getState().addCard({ type: 'Cloze', text: 'Test', tags: [] });

      useStore.getState().addCardIssue(id, {
        agent: 'fact-checker',
        severity: 'error',
        message: 'Fact incorrect',
      });

      const cards = useStore.getState().cards;
      expect(cards[0].issues).toHaveLength(1);
      expect(cards[0].status).toBe('issues');
    });

    it('clears card issues', () => {
      const id = useStore.getState().addCard({ type: 'Cloze', text: 'Test', tags: [] });

      useStore.getState().addCardIssue(id, {
        agent: 'fact-checker',
        severity: 'error',
        message: 'Issue 1',
      });
      useStore.getState().clearCardIssues(id);

      expect(useStore.getState().cards[0].issues).toHaveLength(0);
    });
  });

  describe('navigation', () => {
    it('selects next card', () => {
      useStore.getState().addCards([
        { type: 'Cloze', text: 'Card 1', tags: [] },
        { type: 'Cloze', text: 'Card 2', tags: [] },
      ]);

      expect(useStore.getState().selectedIndex).toBe(0);
      useStore.getState().selectNextCard();
      expect(useStore.getState().selectedIndex).toBe(1);
    });

    it('does not go past last card', () => {
      useStore.getState().addCards([
        { type: 'Cloze', text: 'Card 1', tags: [] },
      ]);

      useStore.getState().selectNextCard();
      useStore.getState().selectNextCard();
      expect(useStore.getState().selectedIndex).toBe(0);
    });
  });

  describe('global feedback', () => {
    it('adds and clears global feedback', () => {
      useStore.getState().addGlobalFeedback('Make cards shorter');
      useStore.getState().addGlobalFeedback('Use more examples');

      expect(useStore.getState().globalFeedback).toHaveLength(2);

      useStore.getState().clearGlobalFeedback();
      expect(useStore.getState().globalFeedback).toHaveLength(0);
    });
  });
});
