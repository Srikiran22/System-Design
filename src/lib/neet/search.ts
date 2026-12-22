export interface SearchItem {
  title: string;
  /** Where the page belongs, such as the title of its phase. */
  place: string;
  href: string;
  /** More words to search in. */
  text: string;
}

const EVENT = "neet:search";

/** Opens the search box from any page, with the words already filled in. */
export const openSearch = (words = "") =>
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: words }));

export function onOpenSearch(open: (words: string) => void) {
  const listen = (event: Event) => open((event as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listen);
  return () => window.removeEventListener(EVENT, listen);
}

/** Finds the pages that contain every word. A word in the title counts for more than one in the text. */
export function search(items: SearchItem[], query: string): SearchItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const score = (item: SearchItem) => {
    const title = item.title.toLowerCase();
    const rest = `${item.place} ${item.text}`.toLowerCase();
    let sum = 0;
    for (const word of words) {
      if (title.startsWith(word)) sum += 4;
      else if (title.includes(word)) sum += 3;
      else if (rest.includes(word)) sum += 1;
      else return 0;
    }
    return sum;
  };
  return items
    .map((item) => ({ item, score: score(item) }))
    .filter((found) => found.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((found) => found.item);
}
