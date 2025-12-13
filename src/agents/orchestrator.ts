import type { Source, FlashCard, AgentType, ValidationResult } from '../types.js';
import { useStore } from '../state.js';
import { createCards } from './card-creator.js';
import { refineCard } from './card-refiner.js';

const MAX_ITERATIONS = 3;

/**
 * Orchestrator - coordinates the sequential agent pipeline
 *
 * Pipeline:
 * 1. CardCreator - draft cards from source
 * 2. FactChecker - verify accuracy
 * 3. ReadbackTester - test precision
 * 4. QualityAuditor - check cognitive effectiveness
 * 5. StyleChecker - suggest improvements
 * 6. CardRefiner - apply fixes (if issues, max 3 iterations)
 */

export class Orchestrator {
  private addActivity(agent: AgentType, message: string, level: 'info' | 'warn' | 'error' | 'success' = 'info', cardId?: string) {
    useStore.getState().addActivity(agent, message, level, cardId);
  }

  /**
   * Run the full pipeline on source material
   */
  async runPipeline(source: Source): Promise<void> {
    const store = useStore.getState();

    // Stage 1: Draft cards
    store.setStage('drafting');
    this.addActivity('card-creator', 'Starting card creation...', 'info');

    const result = await createCards(source, (msg) => {
      this.addActivity('card-creator', msg, 'info');
    });

    if (result.cards.length === 0) {
      this.addActivity('card-creator', 'No cards generated', 'warn');
      store.setStage('complete');
      return;
    }

    // Add cards to store
    const cardIds = store.addCards(result.cards.map((c) => ({
      type: 'Cloze' as const,
      text: c.text,
      extra: c.extra,
      tags: c.tags,
    })));

    this.addActivity('card-creator', `Created ${cardIds.length} cards`, 'success');

    // Run validation loop
    await this.runValidationLoop();
  }

  /**
   * Run validation and refinement loop (max 3 iterations)
   */
  private async runValidationLoop(): Promise<void> {
    const store = useStore.getState();

    for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration++) {
      store.incrementIteration();
      this.addActivity('card-creator', `Starting validation iteration ${iteration}/${MAX_ITERATIONS}`, 'info');

      // Run validators sequentially
      const allResults: ValidationResult[] = [];

      // Fact checker
      store.setStage('fact-checking');
      const factResults = await this.runValidator('fact-checker');
      allResults.push(...factResults);

      // Readback tester
      store.setStage('readback-testing');
      const readbackResults = await this.runValidator('readback-tester');
      allResults.push(...readbackResults);

      // Quality auditor
      store.setStage('quality-auditing');
      const qualityResults = await this.runValidator('quality-auditor');
      allResults.push(...qualityResults);

      // Style checker
      store.setStage('style-checking');
      const styleResults = await this.runValidator('style-checker');
      allResults.push(...styleResults);

      // Check if any cards have issues
      const cardsWithIssues = store.cards.filter((c) => c.issues.length > 0 && c.status !== 'approved' && c.status !== 'rejected');

      if (cardsWithIssues.length === 0) {
        this.addActivity('card-creator', 'All cards passed validation!', 'success');
        break;
      }

      if (iteration < MAX_ITERATIONS) {
        // Refine cards with issues
        store.setStage('refining');
        await this.refineCardsWithIssues(cardsWithIssues);
      } else {
        this.addActivity('card-creator', `${cardsWithIssues.length} cards still have issues after ${MAX_ITERATIONS} iterations`, 'warn');
      }
    }

    // Mark cards without issues as passed
    const finalStore = useStore.getState();
    for (const card of finalStore.cards) {
      if (card.status === 'pending' && card.issues.length === 0) {
        finalStore.updateCardStatus(card.id, 'passed');
      }
    }

    store.setStage('complete');
    this.addActivity('card-creator', 'Pipeline complete', 'success');
  }

  /**
   * Run a validation agent on all pending cards
   *
   * TODO: Integrate with Claude Agent SDK subagent types
   */
  private async runValidator(agent: AgentType): Promise<ValidationResult[]> {
    const store = useStore.getState();
    const cards = store.cards.filter((c) => c.status !== 'approved' && c.status !== 'rejected');

    store.setAgentActive(agent, true);
    this.addActivity(agent, `Validating ${cards.length} cards...`, 'info');

    // TODO: Replace with actual subagent call
    // const result = await Task({
    //   subagent_type: `anki-${agent}`,
    //   prompt: buildValidationPrompt(cards, agent),
    //   ...
    // });

    await delay(500);

    const results: ValidationResult[] = [];

    // Stub: simulate validation (real implementation uses subagents)
    for (const card of cards) {
      results.push({
        cardId: card.id,
        agent,
        passed: true,
        issues: [],
      });
    }

    this.addActivity(agent, `Validation complete`, 'success');
    store.setAgentActive(agent, false);

    return results;
  }

  /**
   * Refine cards that have issues
   */
  private async refineCardsWithIssues(cards: FlashCard[]): Promise<void> {
    const store = useStore.getState();

    this.addActivity('card-refiner', `Refining ${cards.length} cards...`, 'info');

    for (const card of cards) {
      const result = await refineCard(
        { card, issues: card.issues },
        (msg) => this.addActivity('card-refiner', msg, 'info', card.id)
      );

      // Update card with refined content
      store.updateCard(card.id, {
        text: result.text,
        extra: result.extra,
        tags: result.tags,
      });

      // Clear old issues for next validation round
      store.clearCardIssues(card.id);
    }

    this.addActivity('card-refiner', `Refinement complete`, 'success');
  }

  /**
   * Handle user feedback on a specific card
   */
  async handleUserFeedback(cardId: string, feedback: string): Promise<void> {
    const store = useStore.getState();
    const card = store.cards.find((c) => c.id === cardId);

    if (!card) return;

    this.addActivity('card-refiner', `Processing feedback: "${feedback.slice(0, 50)}..."`, 'info', cardId);

    const result = await refineCard(
      { card, issues: card.issues, userFeedback: feedback },
      (msg) => this.addActivity('card-refiner', msg, 'info', cardId)
    );

    store.updateCard(cardId, {
      text: result.text,
      extra: result.extra,
      tags: result.tags,
      status: 'pending', // Re-validate after feedback
    });

    store.clearCardIssues(cardId);
    this.addActivity('card-refiner', `Card updated based on feedback`, 'success', cardId);
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Singleton instance
export const orchestrator = new Orchestrator();
