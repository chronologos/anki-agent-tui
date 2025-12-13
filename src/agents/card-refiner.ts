import type { FlashCard, Issue } from '../types.js';
import { useStore } from '../state.js';

/**
 * Card Refiner Agent
 *
 * Refines cards based on:
 * - Validation agent feedback (issues)
 * - User natural language feedback
 */

export interface RefineRequest {
  card: FlashCard;
  issues: Issue[];
  userFeedback?: string;
}

export interface RefineResult {
  text: string;
  extra?: string;
  tags: string[];
  explanation: string;
}

const CARD_REFINER_PROMPT = `You are a flashcard refinement expert. Given a flashcard with issues or user feedback, improve it.

## Guidelines
- Address all reported issues
- Interpret user feedback naturally
- Maintain the core concept being tested
- Follow cloze formatting: {{c1::answer}}
- Use HTML for formatting: <code>, <b>, <i>
- Keep clozes at sentence end when possible

Output JSON with "text", optional "extra", "tags" array, and "explanation" of changes.`;

/**
 * Refine a single card based on feedback
 *
 * TODO: Integrate with Claude Agent SDK
 */
export async function refineCard(
  request: RefineRequest,
  onProgress: (message: string) => void
): Promise<RefineResult> {
  const store = useStore.getState();

  store.setAgentActive('card-refiner', true);
  onProgress(`Refining card: ${request.card.text.slice(0, 40)}...`);

  // TODO: Replace with actual Agent SDK call
  // const prompt = buildRefinePrompt(request);
  // const result = await query({ prompt, options: { ... } });

  await delay(300);

  store.setAgentActive('card-refiner', false);

  // Return original for now - real implementation will return refined card
  return {
    text: request.card.text,
    extra: request.card.extra,
    tags: request.card.tags,
    explanation: 'No changes made (stub implementation)',
  };
}

function buildRefinePrompt(request: RefineRequest): string {
  let prompt = `${CARD_REFINER_PROMPT}\n\nOriginal card:\n${request.card.text}`;

  if (request.issues.length > 0) {
    prompt += '\n\nIssues to address:';
    for (const issue of request.issues) {
      prompt += `\n- [${issue.agent}] ${issue.message}`;
      if (issue.suggestion) {
        prompt += ` (Suggestion: ${issue.suggestion})`;
      }
    }
  }

  if (request.userFeedback) {
    prompt += `\n\nUser feedback:\n${request.userFeedback}`;
  }

  return prompt;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export { CARD_REFINER_PROMPT };
