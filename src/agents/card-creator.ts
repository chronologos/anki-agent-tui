import type { FlashCard, Source } from '../types.js';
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

Output JSON array of cards with "text", optional "extra", and "tags" fields.`;

/**
 * Create cards from source material
 *
 * TODO: Integrate with Claude Agent SDK
 * For now, this is a stub that will be called by the orchestrator
 */
export async function createCards(
  source: Source,
  onProgress: (message: string) => void
): Promise<CardCreatorResult> {
  const store = useStore.getState();

  store.setAgentActive('card-creator', true);
  onProgress('Analyzing source material...');

  // TODO: Replace with actual Agent SDK call
  // const result = await query({
  //   prompt: `${CARD_CREATOR_PROMPT}\n\nSource:\n${source.content}`,
  //   options: {
  //     outputFormat: {
  //       type: 'json_schema',
  //       schema: CardBatchSchema
  //     }
  //   }
  // });

  // Placeholder - in real implementation, this calls Claude
  onProgress('Extracting concepts...');
  await delay(500);

  onProgress('Generating cards...');
  await delay(500);

  store.setAgentActive('card-creator', false);

  // Return empty for now - real implementation will return cards from Claude
  return { cards: [] };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export { CARD_CREATOR_PROMPT };
