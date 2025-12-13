import type { Source, SourceType } from '../types.js';
/**
 * Detect the type of source from user input
 */
export declare function detectSourceType(input: string): SourceType;
/**
 * Load source content from user input
 */
export declare function loadSource(input: string): Promise<Source>;
/**
 * Truncate content for display purposes
 */
export declare function truncateContent(content: string, maxLength?: number): string;
