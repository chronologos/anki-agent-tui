import { query } from '@anthropic-ai/claude-agent-sdk';
import { useStore } from '../state.js';
const CARD_REFINER_PROMPT = `You are a flashcard refinement expert. Improve the provided flashcards based on the issues and feedback.

## Guidelines
- Address all reported issues from validators
- Interpret user feedback naturally
- Maintain the core concept being tested
- Follow cloze formatting: {{c1::answer}}
- Use HTML for formatting: <code>, <b>, <i>
- Keep clozes at sentence end when possible (question format)

Return a JSON object with a "cards" array containing the refined cards in the same order as input.
Each card has: "text" (required), "extra" (optional), "tags" (required array).`;
const REFINE_SCHEMA = {
    type: 'object',
    properties: {
        cards: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    text: { type: 'string' },
                    extra: { type: 'string' },
                    tags: { type: 'array', items: { type: 'string' } },
                },
                required: ['text', 'tags'],
            },
        },
    },
    required: ['cards'],
};
/**
 * Refine multiple cards based on issues and feedback using Claude Agent SDK
 */
export async function refineCards(cards, feedback, onProgress) {
    const store = useStore.getState();
    store.setAgentActive('card-refiner', true);
    onProgress(`Refining ${cards.length} cards...`);
    try {
        // Build prompt with cards and their issues
        const cardSections = cards.map((card, i) => {
            let section = `Card ${i + 1}:\nText: ${card.text}`;
            if (card.extra)
                section += `\nExtra: ${card.extra}`;
            section += `\nTags: ${card.tags.join(', ')}`;
            if (card.issues.length > 0) {
                section += '\nIssues:';
                for (const issue of card.issues) {
                    section += `\n  - [${issue.agent}] ${issue.message}`;
                    if (issue.suggestion) {
                        section += ` (Suggestion: ${issue.suggestion})`;
                    }
                }
            }
            return section;
        }).join('\n\n');
        let prompt = `${CARD_REFINER_PROMPT}

## Cards to Refine

${cardSections}`;
        if (feedback.length > 0) {
            prompt += `

## User Feedback (apply to all cards)

${feedback.map((f, i) => `${i + 1}. ${f}`).join('\n')}`;
        }
        onProgress('Calling Claude for refinement...');
        const queryGen = query({
            prompt,
            options: {
                model: 'claude-sonnet-4-20250514',
                permissionMode: 'bypassPermissions',
                allowDangerouslySkipPermissions: true,
                outputFormat: {
                    type: 'json_schema',
                    schema: REFINE_SCHEMA,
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
        store.setAgentActive('card-refiner', false);
        return parsed.cards;
    }
    catch (error) {
        store.setAgentActive('card-refiner', false);
        const message = error instanceof Error ? error.message : 'Unknown error';
        onProgress(`Error: ${message}`);
        // Return original cards on error
        return cards.map((c) => ({
            text: c.text,
            extra: c.extra,
            tags: c.tags,
        }));
    }
}
export { CARD_REFINER_PROMPT };
