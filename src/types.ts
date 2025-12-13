import { z } from 'zod';

// ============================================================================
// Source Types
// ============================================================================

export type SourceType = 'text' | 'file' | 'url';

export interface Source {
  type: SourceType;
  content: string;
  origin: string; // Original path/url/description
}

// ============================================================================
// Card Types
// ============================================================================

export type CardStatus = 'pending' | 'passed' | 'issues' | 'approved' | 'rejected';

export type IssueSeverity = 'error' | 'warning' | 'suggestion';

export interface Issue {
  id: string;
  agent: AgentType;
  severity: IssueSeverity;
  message: string;
  suggestion?: string;
}

export interface FlashCard {
  id: string;
  type: 'Cloze';
  text: string;
  extra?: string;
  tags: string[];
  status: CardStatus;
  issues: Issue[];
  feedback: string[]; // User feedback history (natural language)
}

// Schema for structured card output from agents
export const FlashCardSchema = z.object({
  text: z.string(),
  extra: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const CardBatchSchema = z.object({
  cards: z.array(FlashCardSchema),
});

export type CardBatch = z.infer<typeof CardBatchSchema>;

// ============================================================================
// Agent Types
// ============================================================================

export type AgentType =
  | 'card-creator'
  | 'fact-checker'
  | 'readback-tester'
  | 'quality-auditor'
  | 'style-checker'
  | 'card-refiner';

export type ActivityLevel = 'info' | 'warn' | 'error' | 'success';

export interface Activity {
  id: string;
  agent: AgentType;
  message: string;
  level: ActivityLevel;
  cardId?: string;
  timestamp: Date;
}

// ============================================================================
// Pipeline Types
// ============================================================================

export type PipelineStage =
  | 'idle'
  | 'drafting'
  | 'fact-checking'
  | 'readback-testing'
  | 'quality-auditing'
  | 'style-checking'
  | 'refining'
  | 'complete';

export interface ValidationResult {
  cardId: string;
  agent: AgentType;
  passed: boolean;
  issues: Omit<Issue, 'id'>[];
}

// ============================================================================
// UI Types
// ============================================================================

export type PaneType = 'activity' | 'cards';

export type CardPaneView = 'list' | 'detail' | 'feedback' | 'global-feedback';

// ============================================================================
// Anki MCP Types
// ============================================================================

export interface AnkiNote {
  type: 'Cloze';
  deck: string;
  fields: {
    Text: string;
    Extra?: string;
  };
  tags?: string[];
}

export interface AnkiCreateResult {
  noteId: number;
  success: boolean;
  error?: string;
}
