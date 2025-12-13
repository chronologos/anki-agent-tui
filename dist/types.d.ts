import { z } from 'zod';
export type SourceType = 'text' | 'file' | 'url';
export interface Source {
    type: SourceType;
    content: string;
    origin: string;
}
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
    feedback: string[];
}
export declare const FlashCardSchema: z.ZodObject<{
    text: z.ZodString;
    extra: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    text: string;
    tags: string[];
    extra?: string | undefined;
}, {
    text: string;
    extra?: string | undefined;
    tags?: string[] | undefined;
}>;
export declare const CardBatchSchema: z.ZodObject<{
    cards: z.ZodArray<z.ZodObject<{
        text: z.ZodString;
        extra: z.ZodOptional<z.ZodString>;
        tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        text: string;
        tags: string[];
        extra?: string | undefined;
    }, {
        text: string;
        extra?: string | undefined;
        tags?: string[] | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    cards: {
        text: string;
        tags: string[];
        extra?: string | undefined;
    }[];
}, {
    cards: {
        text: string;
        extra?: string | undefined;
        tags?: string[] | undefined;
    }[];
}>;
export type CardBatch = z.infer<typeof CardBatchSchema>;
export type AgentType = 'card-creator' | 'fact-checker' | 'readback-tester' | 'quality-auditor' | 'style-checker' | 'card-refiner';
export type ActivityLevel = 'info' | 'warn' | 'error' | 'success';
export interface Activity {
    id: string;
    agent: AgentType;
    message: string;
    level: ActivityLevel;
    cardId?: string;
    timestamp: Date;
}
export type PipelineStage = 'idle' | 'drafting' | 'fact-checking' | 'readback-testing' | 'quality-auditing' | 'style-checking' | 'refining' | 'complete';
export interface ValidationResult {
    cardId: string;
    agent: AgentType;
    passed: boolean;
    issues: Omit<Issue, 'id'>[];
}
export type PaneType = 'activity' | 'cards';
export type CardPaneView = 'list' | 'detail' | 'feedback' | 'global-feedback';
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
