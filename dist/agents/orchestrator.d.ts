import type { Source } from '../types.js';
export declare class Orchestrator {
    private addActivity;
    /**
     * Run the full pipeline on source material
     */
    runPipeline(source: Source): Promise<void>;
    /**
     * Run validation and refinement loop (max 3 iterations)
     */
    private runValidationLoop;
    /**
     * Run a validation agent on cards using Claude Agent SDK
     */
    private runValidator;
    /**
     * Refine cards that have issues
     */
    private refineCardsWithIssues;
    /**
     * Handle user feedback on a specific card (immediate refinement)
     */
    handleUserFeedback(cardId: string, feedback: string): Promise<void>;
}
export declare const orchestrator: Orchestrator;
