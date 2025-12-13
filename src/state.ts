import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type {
  Source,
  FlashCard,
  CardStatus,
  Activity,
  ActivityLevel,
  AgentType,
  PipelineStage,
  PaneType,
  CardPaneView,
  Issue,
} from './types.js';

// ============================================================================
// Store Interface
// ============================================================================

interface AppState {
  // Source
  source: Source | null;
  setSource: (source: Source) => void;

  // Cards
  cards: FlashCard[];
  selectedIndex: number;
  addCard: (card: Omit<FlashCard, 'id' | 'status' | 'issues' | 'feedback'>) => string;
  addCards: (cards: Omit<FlashCard, 'id' | 'status' | 'issues' | 'feedback'>[]) => string[];
  updateCard: (id: string, updates: Partial<FlashCard>) => void;
  updateCardStatus: (id: string, status: CardStatus) => void;
  addCardIssue: (cardId: string, issue: Omit<Issue, 'id'>) => void;
  addCardIssues: (cardId: string, issues: Omit<Issue, 'id'>[]) => void;
  clearCardIssues: (cardId: string, agent?: AgentType) => void;
  addCardFeedback: (cardId: string, feedback: string) => void;
  setSelectedIndex: (index: number) => void;
  selectNextCard: () => void;
  selectPrevCard: () => void;
  getSelectedCard: () => FlashCard | null;
  getApprovedCards: () => FlashCard[];

  // Pipeline
  stage: PipelineStage;
  iteration: number;
  setStage: (stage: PipelineStage) => void;
  incrementIteration: () => void;
  resetPipeline: () => void;

  // Agents
  activities: Activity[];
  activeAgents: Set<AgentType>;
  addActivity: (agent: AgentType, message: string, level: ActivityLevel, cardId?: string) => void;
  setAgentActive: (agent: AgentType, active: boolean) => void;
  clearActivities: () => void;

  // UI
  focusedPane: PaneType;
  cardPaneView: CardPaneView;
  setFocusedPane: (pane: PaneType) => void;
  setCardPaneView: (view: CardPaneView) => void;
  togglePane: () => void;

  // Global feedback (applies to all cards in next refinement)
  globalFeedback: string[];
  addGlobalFeedback: (feedback: string) => void;
  clearGlobalFeedback: () => void;

  // Reset
  reset: () => void;
}

// ============================================================================
// Initial State
// ============================================================================

const initialState = {
  source: null,
  cards: [],
  selectedIndex: 0,
  stage: 'idle' as PipelineStage,
  iteration: 0,
  activities: [],
  activeAgents: new Set<AgentType>(),
  focusedPane: 'activity' as PaneType,
  cardPaneView: 'list' as CardPaneView,
  globalFeedback: [] as string[],
};

// ============================================================================
// Store Implementation
// ============================================================================

export const useStore = create<AppState>((set, get) => ({
  // Source
  source: initialState.source,
  setSource: (source) => set({ source }),

  // Cards
  cards: initialState.cards,
  selectedIndex: initialState.selectedIndex,

  addCard: (card) => {
    const id = nanoid();
    const newCard: FlashCard = {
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
    const newCards: FlashCard[] = cards.map((card) => ({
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
      cards: state.cards.map((card) =>
        card.id === id ? { ...card, ...updates } : card
      ),
    }));
  },

  updateCardStatus: (id, status) => {
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === id ? { ...card, status } : card
      ),
    }));
  },

  addCardIssue: (cardId, issue) => {
    const issueWithId: Issue = { ...issue, id: nanoid() };
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === cardId
          ? { ...card, issues: [...card.issues, issueWithId], status: 'issues' }
          : card
      ),
    }));
  },

  addCardIssues: (cardId, issues) => {
    const issuesWithIds: Issue[] = issues.map((issue) => ({ ...issue, id: nanoid() }));
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === cardId
          ? { ...card, issues: [...card.issues, ...issuesWithIds], status: 'issues' }
          : card
      ),
    }));
  },

  clearCardIssues: (cardId, agent) => {
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === cardId
          ? {
              ...card,
              issues: agent
                ? card.issues.filter((i) => i.agent !== agent)
                : [],
            }
          : card
      ),
    }));
  },

  addCardFeedback: (cardId, feedback) => {
    set((state) => ({
      cards: state.cards.map((card) =>
        card.id === cardId
          ? { ...card, feedback: [...card.feedback, feedback] }
          : card
      ),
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
    const activity: Activity = {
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
      } else {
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
