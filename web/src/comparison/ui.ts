export function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, cls?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

export function mount(id: string): Element {
  const node = document.getElementById(id);
  if (!node) throw new Error('Missing comparison element: ' + id);
  return node;
}

export function source(label: string, href: string): HTMLAnchorElement {
  const node = element('a', label, 'text-link');
  // Sources are reviewed build-time benchmark data. Keep navigation on HTTPS.
  const url = new URL(href);
  if (url.protocol !== 'https:') throw new Error('Expected an HTTPS source URL');
  node.href = url.href;
  return node;
}

export function format(value: number | null, digits: number, suffix = ''): string {
  return value == null || !Number.isFinite(value) ? '—' : value.toFixed(digits) + suffix;
}

export function signed(value: number | null, digits = 2): string {
  return value == null ? '—' : (value > 0 ? '+' : '') + format(value, digits, ' dB');
}

export function disclosure(label: string, contents: HTMLElement): HTMLDetailsElement {
  const details = element('details', undefined, 'data-drawer');
  details.append(element('summary', label), contents);
  return details;
}

export function table(headers: string[], rows: string[][], label: string): HTMLElement {
  const wrapper = element('div', undefined, 'scroll');
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', label + ' (scrollable)');
  const table = document.createElement('table');
  table.setAttribute('aria-label', label);
  const header = table.createTHead().insertRow();
  for (const title of headers) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = title;
    header.append(th);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    row.forEach((value, i) => {
      if (i === 0) {
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = value;
        tr.append(th);
      } else tr.insertCell().textContent = value;
    });
  }
  wrapper.append(table);
  return wrapper;
}
