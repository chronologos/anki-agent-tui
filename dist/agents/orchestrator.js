import { query } from '@anthropic-ai/claude-agent-sdk';
import { useStore } from '../state.js';
import { createCards } from './card-creator.js';
import { refineCards } from './card-refiner.js';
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
// Validation prompts for each agent type
const VALIDATOR_PROMPTS = {
    'fact-checker': `You are a fact-checking agent for Anki flashcards. Verify the technical accuracy of each card.

For each card, check:
- Are the facts stated correct?
- Are there any misleading or incomplete claims?
- Would an expert in the field agree with the content?

Return JSON with a "results" array. Each result has:
- "cardIndex": number (0-indexed)
- "passed": boolean
- "issues": array of { "message": string, "suggestion": string }`,
    'readback-tester': `You are a readback testing agent. Test if each card's cloze deletion has exactly ONE correct answer.

The readback test: Read the card with ___ replacing the cloze. Is there only one reasonable answer that fits?
- Synonyms and minor phrasing variations are OK
- Distinct concepts or multiple valid answers = FAIL

Return JSON with a "results" array. Each result has:
- "cardIndex": number (0-indexed)
- "passed": boolean
- "issues": array of { "message": string, "suggestion": string }`,
    'quality-auditor': `You are a quality auditor for flashcard cognitive effectiveness.

Check each card for:
- Tautology: Does the question give away the answer?
- Atomicity: Does the card test exactly one concept?
- Effortful recall: Does it require active thinking (not pattern matching)?
- Understanding: Does it test comprehension, not just memorization?

Return JSON with a "results" array. Each result has:
- "cardIndex": number (0-indexed)
- "passed": boolean
- "issues": array of { "message": string, "suggestion": string }`,
    'style-checker': `You are a style checker for Anki flashcards.

Check each card for:
- Cloze placement: Is the cloze at sentence end (question format preferred)?
- HTML formatting: Uses <code>, <b>, <i> not markdown?
- Clarity: Is the phrasing clear and concise?
- Single vs multi-cloze: Is the choice appropriate?

Return JSON with a "results" array. Each result has:
- "cardIndex": number (0-indexed)
- "passed": boolean
- "issues": array of { "message": string, "suggestion": string }`,
};
const VALIDATION_SCHEMA = {
    type: 'object',
    properties: {
        results: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    cardIndex: { type: 'number' },
                    passed: { type: 'boolean' },
                    issues: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                message: { type: 'string' },
                                suggestion: { type: 'string' },
                            },
                            required: ['message'],
                        },
                    },
                },
                required: ['cardIndex', 'passed', 'issues'],
            },
        },
    },
    required: ['results'],
};
// Map agent types to severity levels
const AGENT_SEVERITY = {
    'fact-checker': 'error',
    'readback-tester': 'error',
    'quality-auditor': 'warning',
    'style-checker': 'suggestion',
    'card-creator': 'error',
    'card-refiner': 'warning',
};
export class Orchestrator {
    addActivity(agent, message, level = 'info', cardId) {
        useStore.getState().addActivity(agent, message, level, cardId);
    }
    /**
     * Run the full pipeline on source material
     */
    async runPipeline(source) {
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
            type: 'Cloze',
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
    async runValidationLoop() {
        const store = useStore.getState();
        for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration++) {
            store.incrementIteration();
            this.addActivity('card-creator', `Validation iteration ${iteration}/${MAX_ITERATIONS}`, 'info');
            // Get cards that need validation
            const cardsToValidate = useStore.getState().cards.filter((c) => c.status !== 'approved' && c.status !== 'rejected');
            if (cardsToValidate.length === 0) {
                this.addActivity('card-creator', 'No cards to validate', 'info');
                break;
            }
            // Run validators sequentially
            store.setStage('fact-checking');
            await this.runValidator('fact-checker', cardsToValidate);
            store.setStage('readback-testing');
            await this.runValidator('readback-tester', cardsToValidate);
            store.setStage('quality-auditing');
            await this.runValidator('quality-auditor', cardsToValidate);
            store.setStage('style-checking');
            await this.runValidator('style-checker', cardsToValidate);
            // Check if any cards have issues
            const currentCards = useStore.getState().cards;
            const cardsWithIssues = currentCards.filter((c) => c.issues.length > 0 && c.status !== 'approved' && c.status !== 'rejected');
            if (cardsWithIssues.length === 0) {
                this.addActivity('card-creator', 'All cards passed validation!', 'success');
                break;
            }
            if (iteration < MAX_ITERATIONS) {
                // Refine cards with issues
                store.setStage('refining');
                await this.refineCardsWithIssues(cardsWithIssues);
            }
            else {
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
        finalStore.setStage('complete');
        this.addActivity('card-creator', 'Pipeline complete', 'success');
    }
    /**
     * Run a validation agent on cards using Claude Agent SDK
     */
    async runValidator(agentType, cards) {
        const store = useStore.getState();
        if (!VALIDATOR_PROMPTS[agentType]) {
            return [];
        }
        store.setAgentActive(agentType, true);
        this.addActivity(agentType, `Validating ${cards.length} cards...`, 'info');
        try {
            // Build card list for prompt
            const cardList = cards.map((c, i) => {
                const text = agentType === 'readback-tester'
                    ? c.text.replace(/\{\{c\d+::([^}]+)\}\}/g, '___') // Replace clozes with blanks
                    : c.text;
                return `Card ${i + 1}: ${text}`;
            }).join('\n\n');
            const prompt = `${VALIDATOR_PROMPTS[agentType]}

## Cards to Validate

${cardList}`;
            const queryGen = query({
                prompt,
                options: {
                    model: 'claude-sonnet-4-20250514',
                    permissionMode: 'bypassPermissions',
                    allowDangerouslySkipPermissions: true,
                    outputFormat: {
                        type: 'json_schema',
                        schema: VALIDATION_SCHEMA,
                    },
                },
            });
            // Consume the async generator to get the result
            let result;
            for await (const message of queryGen) {
                if (message.type === 'result') {
                    result = message;
                }
            }
            if (!result || result.subtype !== 'success') {
                throw new Error('Failed to get response from Claude');
            }
            const parsed = result.structured_output;
            const results = [];
            // Process results and add issues to cards
            for (const r of parsed.results) {
                const card = cards[r.cardIndex];
                if (!card)
                    continue;
                const issues = r.issues.map((issue) => ({
                    agent: agentType,
                    severity: AGENT_SEVERITY[agentType],
                    message: issue.message,
                    suggestion: issue.suggestion,
                }));
                if (issues.length > 0) {
                    store.addCardIssues(card.id, issues);
                    this.addActivity(agentType, `Issues found`, 'warn', card.id);
                }
                results.push({
                    cardId: card.id,
                    agent: agentType,
                    passed: r.passed,
                    issues,
                });
            }
            const passedCount = results.filter((r) => r.passed).length;
            this.addActivity(agentType, `${passedCount}/${cards.length} passed`, passedCount === cards.length ? 'success' : 'info');
            store.setAgentActive(agentType, false);
            return results;
        }
        catch (error) {
            store.setAgentActive(agentType, false);
            const message = error instanceof Error ? error.message : 'Unknown error';
            this.addActivity(agentType, `Error: ${message}`, 'error');
            return [];
        }
    }
    /**
     * Refine cards that have issues
     */
    async refineCardsWithIssues(cards) {
        const store = useStore.getState();
        const globalFeedback = store.globalFeedback;
        this.addActivity('card-refiner', `Refining ${cards.length} cards...`, 'info');
        const refinedCards = await refineCards(cards, globalFeedback, (msg) => this.addActivity('card-refiner', msg, 'info'));
        // Update cards with refined content
        for (let i = 0; i < cards.length; i++) {
            const original = cards[i];
            const refined = refinedCards[i];
            if (!refined)
                continue;
            store.updateCard(original.id, {
                text: refined.text,
                extra: refined.extra,
                tags: refined.tags,
            });
            // Clear old issues for next validation round
            store.clearCardIssues(original.id);
        }
        // Clear global feedback after applying
        if (globalFeedback.length > 0) {
            store.clearGlobalFeedback();
            this.addActivity('card-refiner', `Applied ${globalFeedback.length} global feedback items`, 'info');
        }
        this.addActivity('card-refiner', `Refinement complete`, 'success');
    }
    /**
     * Handle user feedback on a specific card (immediate refinement)
     */
    async handleUserFeedback(cardId, feedback) {
        const store = useStore.getState();
        const card = store.cards.find((c) => c.id === cardId);
        if (!card)
            return;
        this.addActivity('card-refiner', `Processing feedback...`, 'info', cardId);
        const refinedCards = await refineCards([card], [feedback], (msg) => this.addActivity('card-refiner', msg, 'info', cardId));
        if (refinedCards[0]) {
            store.updateCard(cardId, {
                text: refinedCards[0].text,
                extra: refinedCards[0].extra,
                tags: refinedCards[0].tags,
                status: 'pending', // Re-validate after feedback
            });
            store.clearCardIssues(cardId);
            this.addActivity('card-refiner', `Card updated`, 'success', cardId);
        }
    }
}
// Singleton instance
export const orchestrator = new Orchestrator();
