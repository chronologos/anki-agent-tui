import type { Source } from '../types.js';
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
declare const CARD_CREATOR_PROMPT = "You are a flashcard creation expert. Create high-quality Anki cloze deletion cards from the provided source material.\n\n## Formatting Rules\n1. Use {{c1::answer}} or {{c1::answer::hint}} format for clozes\n2. Use HTML tags for formatting: <code>, <b>, <i>, <pre>\n3. Place clozes at sentence end when possible (question format)\n4. Use single-cloze unless testing tightly coupled concepts\n\n## Apply These Analytical Lenses\n- **Attributes**: What properties define this concept?\n- **Comparisons**: How do concepts compare/contrast?\n- **Parts/Wholes**: What are the components?\n- **Causes/Effects**: What mechanisms produce what outcomes?\n- **Significance**: Why does this matter?\n- **Misconceptions**: What might learners get wrong?\n\n## Quality Criteria\n- One testable unit of knowledge per card\n- Exactly one correct answer per cloze\n- Test understanding, not just recall\n- Require active thinking\n\nReturn a JSON object with a \"cards\" array. Each card has:\n- \"text\": the card text with {{c1::cloze}} deletions (required)\n- \"extra\": additional context shown after answer (optional)\n- \"tags\": array of tags for organization (required, can be empty)";
/**
 * Create cards from source material using Claude Agent SDK
 */
export declare function createCards(source: Source, onProgress: (message: string) => void): Promise<CardCreatorResult>;
export { CARD_CREATOR_PROMPT };
