/**
 * Per-browser settings from the Settings section on the Stats page. The chat
 * reads them when it builds a session, so a change applies to the next chat.
 */

const SOURCE_LINKS_KEY = "type-tracker:source-links";

/**
 * Whether the AI chat names sources as search links. On by default. The model
 * never writes a URL itself (it can't look anything up, so its URLs are
 * guesses); it names the author and title and the app links to a search.
 */
export function getSourceLinks() {
  try {
    return globalThis.localStorage?.getItem(SOURCE_LINKS_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSourceLinks(on) {
  try {
    globalThis.localStorage?.setItem(SOURCE_LINKS_KEY, on ? "on" : "off");
  } catch {
    // Storage blocked (private mode): the choice lasts until the page reloads.
  }
}

/** The search a `[Author, Title](search)` link in a chat answer opens. */
export function sourceSearchUrl(query) {
  return `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`;
}
