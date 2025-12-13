import { query, type SDKResultMessage } from '@anthropic-ai/claude-agent-sdk';
import type { Source } from '../types.js';
import { useStore } from '../state.js';

/**
 * Card Creator Agent
 *
 * Drafts flashcards from source material using analytical lenses:
 * - Attributes & Tendencies
 * - Similarities & Differences
 * - Parts/Wholes
 * - Causes/Effects
 * - Significance & Implications
 * - Misconceptions & Clarifications
 */

export interface CardCreatorResult {
  cards: Array<{
    text: string;
    extra?: string;
    tags: string[];
  }>;
}

const CARD_CREATOR_PROMPT = `You are a flashcard creation expert. Create high-quality Anki cloze deletion cards from the provided source material.

## Formatting Rules
1. Use {{c1::answer}} or {{c1::answer::hint}} format for clozes
2. Use HTML tags for formatting: <code>, <b>, <i>, <pre>
3. Place clozes at sentence end when possible (question format)
4. Use single-cloze unless testing tightly coupled concepts

## Apply These Analytical Lenses
- **Attributes**: What properties define this concept?
- **Comparisons**: How do concepts compare/contrast?
- **Parts/Wholes**: What are the components?
- **Causes/Effects**: What mechanisms produce what outcomes?
- **Significance**: Why does this matter?
- **Misconceptions**: What might learners get wrong?

## Quality Criteria
- One testable unit of knowledge per card
- Exactly one correct answer per cloze
- Test understanding, not just recall
- Require active thinking

Return a JSON object with a "cards" array. Each card has:
- "text": the card text with {{c1::cloze}} deletions (required)
- "extra": additional context shown after answer (optional)
- "tags": array of tags for organization (required, can be empty)`;

const CARD_SCHEMA = {
  type: 'object' as const,
  properties: {
    cards: {
      type: 'array' as const,
      items: {
        type: 'object' as const,
        properties: {
          text: { type: 'string' as const, description: 'Card text with {{c1::cloze}} deletions' },
          extra: { type: 'string' as const, description: 'Additional context shown after answer' },
          tags: { type: 'array' as const, items: { type: 'string' as const }, description: 'Tags for organization' },
        },
        required: ['text', 'tags'] as const,
      },
    },
  },
  required: ['cards'] as const,
};

/**
 * Create cards from source material using Claude Agent SDK
 */
export async function createCards(
  source: Source,
  onProgress: (message: string) => void
): Promise<CardCreatorResult> {
  const store = useStore.getState();

  store.setAgentActive('card-creator', true);
  onProgress('Analyzing source material...');

  try {
    const prompt = `${CARD_CREATOR_PROMPT}

## Source Material
${source.content}

Create flashcards that capture the key concepts from this material.`;

    onProgress('Generating cards with Claude...');

    const queryGen = query({
      prompt,
      options: {
        model: 'claude-sonnet-4-20250514',
        permissionMode: 'bypassPermissions',
        allowDangerouslySkipPermissions: true,
        outputFormat: {
          type: 'json_schema',
          schema: CARD_SCHEMA,
        },
      },
    });

    // Consume the async generator to get the result
    let result: SDKResultMessage | undefined;
    for await (const message of queryGen) {
      if (message.type === 'result') {
        result = message;
      }
    }

    if (!result || result.subtype !== 'success') {
      throw new Error('Failed to get response from Claude');
    }

    onProgress('Parsing response...');

    // Extract structured output
    const parsed = result.structured_output as CardCreatorResult;
    if (!parsed?.cards || !Array.isArray(parsed.cards)) {
      throw new Error('Invalid response: missing cards array');
    }

    store.setAgentActive('card-creator', false);
    return parsed;
  } catch (error) {
    store.setAgentActive('card-creator', false);
    const message = error instanceof Error ? error.message : 'Unknown error';
    onProgress(`Error: ${message}`);
    throw error;
  }
}

export { CARD_CREATOR_PROMPT };
