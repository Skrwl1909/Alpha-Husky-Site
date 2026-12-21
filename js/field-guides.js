(() => {
  const search = document.querySelector('#guide-search');
  const category = document.querySelector('#guide-filter');
  const tools = document.querySelector('#guide-tools');
  const status = document.querySelector('#guide-count');
  const groups = [...document.querySelectorAll('[data-guide-category]')];
  const clean = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
  if (search && category && tools && status) {
    const update = () => {
      const terms = clean(search.value).split(/\s+/).filter(Boolean);
      let count = 0;
      for (const group of groups) {
        let matches = 0;
        for (const item of group.querySelectorAll('[data-guide-item]')) {
          item.hidden = !((!category.value || category.value === group.dataset.guideCategory) &&
            terms.every(term => clean(item.dataset.guideItem).includes(term)));
          if (!item.hidden) matches++;
        }
        count += matches;
        group.hidden = matches === 0;
      }
      status.textContent = count ? `${count} ${count === 1 ? 'guide' : 'guides'}` : 'No guides found. Try a different search or category.';
    };
    search.addEventListener('input', update);
    category.addEventListener('change', update);
    tools.hidden = false;
    update();
  }
  const share = document.querySelector('[data-guide-share]');
  if (!share) return;
  const feedback = document.querySelector('#guide-share-feedback');
  const canonical = document.querySelector('link[rel=canonical]').href;
  share.hidden = false;
  share.addEventListener('click', async () => {
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({title: document.querySelector('h1').textContent, url: canonical});
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(canonical);
        feedback.textContent = 'Link copied.';
      } else {
        feedback.textContent = 'Copy the link from your browser address bar.';
      }
    } catch (error) {
      if (error.name !== 'AbortError') feedback.textContent = 'Copy the link from your browser address bar.';
    }
  });
})();
