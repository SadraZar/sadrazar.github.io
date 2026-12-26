/* Navigation, publication filters and local citation controls. No external scripts. */
(() => {
  'use strict';
  const find = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const id = name => document.getElementById(name);
  const menu = find('.menu-switch');
  const nav = id('navigation');

  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    find('span', menu).textContent = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      showMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) showMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.site-header')) showMenu(false);
  });
  window.matchMedia('(max-width:46rem)').addEventListener('change', () => showMenu(false));

  const news = find('[data-news]');
  if (news) {
    const earlier = id(news.getAttribute('aria-controls'));
    earlier.hidden = true;
    news.addEventListener('click', () => {
      earlier.hidden = !earlier.hidden;
      news.setAttribute('aria-expanded', String(!earlier.hidden));
      news.textContent = earlier.hidden ? 'Show all news' : 'Show less';
    });
  }
  const types = all('.filters button');
  function filter(kind) {
    let count = 0;
    for (const section of all('.year')) {
      let matches = 0;
      for (const item of all('.paper', section)) {
        item.hidden = kind !== 'All' && item.dataset.kind !== kind;
        if (!item.hidden) matches++;
      }
      section.hidden = matches === 0;
      count += matches;
    }
    for (const option of types) option.setAttribute('aria-pressed', String(option.dataset.kind === kind));
    const equal = find('.filters + .equal');
    if (equal) equal.hidden = !find('.paper:not([hidden]) .authors sup');
    const countLabel = find('.filter-count');
    if (countLabel) countLabel.textContent = count + (count === 1 ? ' entry' : ' entries');
  }
  if (types.length) {
    filter('All');
    types.forEach(button => button.addEventListener('click', () => {
      filter(button.dataset.kind);
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    }));
  }
  function togglePanel(button, show) {
    const next = id(button.dataset.panel);
    const open = show ?? next.hidden;
    const article = button.closest('.paper');
    all('[data-panel]', article).forEach(other => {
      const expanded = open && button === other;
      id(other.dataset.panel).hidden = !expanded;
      other.setAttribute('aria-expanded', String(expanded));
    });
  }
  all('[data-panel]').forEach(button => button.addEventListener('click', () => togglePanel(button)));
  all('[data-open-summary]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    togglePanel(find('[data-panel="summary-' + link.dataset.openSummary + '"]'));
  }));
  all('button[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const box = button.closest('.bib');
    const code = find('code', box);
    const status = find('[role="status"]', box);
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Copied';
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Text selected. Press Ctrl+C or ⌘C to copy.';
    }
    setTimeout(() => { status.textContent = ''; }, 3500);
  }));
  function respondToHash() {
    const target = id(location.hash.substring(1));
    if (!target) return;
    const article = target.closest('.paper');
    if (article && article.hidden) filter('All');
    if (target.classList.contains('extra')) {
      const control = find('[data-panel="' + target.id + '"]', article);
      if (control) togglePanel(control, true);
    }
    if (article && target === article && find('[data-open-summary]', article) && types.length) {
      togglePanel(find('[data-panel="summary-' + article.id + '"]', article), true);
    }
    if (target.id === 'past-news' && target.hidden && news) news.click();
    if (article || target.id === 'past-news') target.scrollIntoView({behavior:'instant',block:'start'});
  }
  window.addEventListener('hashchange',respondToHash);
  document.documentElement.classList.add('enhanced');
  respondToHash();
})();
