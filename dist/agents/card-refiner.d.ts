import type { FlashCard } from '../types.js';
/**
 * Card Refiner Agent
 *
 * Refines cards based on:
 * - Validation agent feedback (issues)
 * - User natural language feedback
 * - Global feedback (applied to all cards)
 */
export interface RefinedCard {
    text: string;
    extra?: string;
    tags: string[];
}
declare const CARD_REFINER_PROMPT = "You are a flashcard refinement expert. Improve the provided flashcards based on the issues and feedback.\n\n## Guidelines\n- Address all reported issues from validators\n- Interpret user feedback naturally\n- Maintain the core concept being tested\n- Follow cloze formatting: {{c1::answer}}\n- Use HTML for formatting: <code>, <b>, <i>\n- Keep clozes at sentence end when possible (question format)\n\nReturn a JSON object with a \"cards\" array containing the refined cards in the same order as input.\nEach card has: \"text\" (required), \"extra\" (optional), \"tags\" (required array).";
/**
 * Refine multiple cards based on issues and feedback using Claude Agent SDK
 */
export declare function refineCards(cards: FlashCard[], feedback: string[], onProgress: (message: string) => void): Promise<RefinedCard[]>;
export { CARD_REFINER_PROMPT };
