import { onBeforeUnmount, watch } from 'vue';

// A control owns just its query keys. Read the current URL for every write
// so chapter, language and chart updates never replace each other.
export function useQueryState(
  restore: (query: URLSearchParams) => void,
  values: () => Record<string, string | null>,
) {
  const read = () => restore(new URLSearchParams(location.search));
  read();
  window.addEventListener('popstate', read);
  onBeforeUnmount(() => window.removeEventListener('popstate', read));
  watch(values, entries => {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(entries)) {
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }, { flush: 'post' });
}
