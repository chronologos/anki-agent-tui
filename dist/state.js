import { create } from 'zustand';
import { nanoid } from 'nanoid';
// ============================================================================
// Initial State
// ============================================================================
const initialState = {
    source: null,
    cards: [],
    selectedIndex: 0,
    stage: 'idle',
    iteration: 0,
    activities: [],
    activeAgents: new Set(),
    focusedPane: 'activity',
    cardPaneView: 'list',
    globalFeedback: [],
};
// ============================================================================
// Store Implementation
// ============================================================================
export const useStore = create((set, get) => ({
    // Source
    source: initialState.source,
    setSource: (source) => set({ source }),
    // Cards
    cards: initialState.cards,
    selectedIndex: initialState.selectedIndex,
    addCard: (card) => {
        const id = nanoid();
        const newCard = {
            ...card,
            id,
            status: 'pending',
            issues: [],
            feedback: [],
        };
        set((state) => ({ cards: [...state.cards, newCard] }));
        return id;
    },
    addCards: (cards) => {
        const newCards = cards.map((card) => ({
            ...card,
            id: nanoid(),
            status: 'pending',
            issues: [],
            feedback: [],
        }));
        set((state) => ({ cards: [...state.cards, ...newCards] }));
        return newCards.map((c) => c.id);
    },
    updateCard: (id, updates) => {
        set((state) => ({
            cards: state.cards.map((card) => card.id === id ? { ...card, ...updates } : card),
        }));
    },
    updateCardStatus: (id, status) => {
        set((state) => ({
            cards: state.cards.map((card) => card.id === id ? { ...card, status } : card),
        }));
    },
    addCardIssue: (cardId, issue) => {
        const issueWithId = { ...issue, id: nanoid() };
        set((state) => ({
            cards: state.cards.map((card) => card.id === cardId
                ? { ...card, issues: [...card.issues, issueWithId], status: 'issues' }
                : card),
        }));
    },
    addCardIssues: (cardId, issues) => {
        const issuesWithIds = issues.map((issue) => ({ ...issue, id: nanoid() }));
        set((state) => ({
            cards: state.cards.map((card) => card.id === cardId
                ? { ...card, issues: [...card.issues, ...issuesWithIds], status: 'issues' }
                : card),
        }));
    },
    clearCardIssues: (cardId, agent) => {
        set((state) => ({
            cards: state.cards.map((card) => card.id === cardId
                ? {
                    ...card,
                    issues: agent
                        ? card.issues.filter((i) => i.agent !== agent)
                        : [],
                }
                : card),
        }));
    },
    addCardFeedback: (cardId, feedback) => {
        set((state) => ({
            cards: state.cards.map((card) => card.id === cardId
                ? { ...card, feedback: [...card.feedback, feedback] }
                : card),
        }));
    },
    setSelectedIndex: (index) => set({ selectedIndex: index }),
    selectNextCard: () => {
        const { cards, selectedIndex } = get();
        if (cards.length > 0) {
            set({ selectedIndex: Math.min(selectedIndex + 1, cards.length - 1) });
        }
    },
    selectPrevCard: () => {
        const { selectedIndex } = get();
        set({ selectedIndex: Math.max(selectedIndex - 1, 0) });
    },
    getSelectedCard: () => {
        const { cards, selectedIndex } = get();
        return cards[selectedIndex] ?? null;
    },
    getApprovedCards: () => {
        return get().cards.filter((c) => c.status === 'approved');
    },
    // Pipeline
    stage: initialState.stage,
    iteration: initialState.iteration,
    setStage: (stage) => set({ stage }),
    incrementIteration: () => {
        set((state) => ({ iteration: state.iteration + 1 }));
    },
    resetPipeline: () => {
        set({ stage: 'idle', iteration: 0 });
    },
    // Agents
    activities: initialState.activities,
    activeAgents: initialState.activeAgents,
    addActivity: (agent, message, level, cardId) => {
        const activity = {
            id: nanoid(),
            agent,
            message,
            level,
            cardId,
            timestamp: new Date(),
        };
        set((state) => ({
            activities: [...state.activities, activity],
        }));
    },
    setAgentActive: (agent, active) => {
        set((state) => {
            const newActiveAgents = new Set(state.activeAgents);
            if (active) {
                newActiveAgents.add(agent);
            }
            else {
                newActiveAgents.delete(agent);
            }
            return { activeAgents: newActiveAgents };
        });
    },
    clearActivities: () => set({ activities: [] }),
    // UI
    focusedPane: initialState.focusedPane,
    cardPaneView: initialState.cardPaneView,
    setFocusedPane: (pane) => set({ focusedPane: pane }),
    setCardPaneView: (view) => set({ cardPaneView: view }),
    togglePane: () => {
        set((state) => ({
            focusedPane: state.focusedPane === 'activity' ? 'cards' : 'activity',
        }));
    },
    // Global feedback
    globalFeedback: initialState.globalFeedback,
    addGlobalFeedback: (feedback) => {
        set((state) => ({
            globalFeedback: [...state.globalFeedback, feedback],
        }));
    },
    clearGlobalFeedback: () => set({ globalFeedback: [] }),
    // Reset
    reset: () => set(initialState),
}));
