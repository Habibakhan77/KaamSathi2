/**
 * Hand-off between the navbar search overlay and the homepage AI search
 * (HeroAISearch), so both use the same parse + match flow and results card.
 *
 * - On the homepage the overlay fires AI_SEARCH_EVENT with the query.
 * - On any other page it navigates to `/?ask=<query>`, and HeroAISearch runs
 *   the query once it mounts.
 */
export const AI_SEARCH_EVENT = "ks:ai-search";
export const AI_SEARCH_PARAM = "ask";

/** URL that opens the homepage and runs `query` through the AI search. */
export function aiSearchUrl(query: string): string {
  return `/?${AI_SEARCH_PARAM}=${encodeURIComponent(query)}`;
}

/** Runs `query` in the AI search that is already on screen (homepage only). */
export function dispatchAiSearch(query: string): void {
  window.dispatchEvent(new CustomEvent<string>(AI_SEARCH_EVENT, { detail: query }));
}
