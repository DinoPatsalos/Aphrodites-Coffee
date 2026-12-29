// Catalogue filters. Without JavaScript every product is simply shown.
const filters = document.querySelector('.filters');
if (filters) {
  const cards = [...document.querySelectorAll('.card')];
  const apply = () => {
    const data = new FormData(filters);
    const category = data.get('category') ?? '';
    let shown = 0;
    for (const card of cards) {
      card.hidden = (category && card.dataset.category !== category) || (data.has('stock') && card.dataset.stock !== 'true');
      if (!card.hidden) shown++;
    }
    document.querySelector('.none').hidden = shown > 0;
  };
  filters.hidden = false;
  filters.addEventListener('change', apply);
  filters.addEventListener('submit', (e) => e.preventDefault());
  apply(); // browsers restore ticked boxes when going back
}

// Guide viewer. Without JavaScript the guides simply open as images.
const box = document.getElementById('lightbox');
if (box) {
  const image = box.querySelector('img');
  document.querySelectorAll('[data-photo]').forEach((link) =>
    link.addEventListener('click', (e) => {
      e.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      box.showModal();
    })
  );
  box.addEventListener('click', () => box.close());
}

// Facebook posts load only when asked for: they are heavy and Facebook tracks visitors.
const feed = document.querySelector('.feed');
if (feed) {
  feed.hidden = false;
  feed.querySelector('button').addEventListener('click', () => {
    feed.classList.add('on');
    const width = Math.min(500, Math.max(180, Math.round(feed.clientWidth)));
    const query = new URLSearchParams({ href: feed.dataset.page, tabs: 'timeline', width, height: 640, small_header: true, adapt_container_width: true });
    const frame = document.createElement('iframe');
    frame.title = 'Latest Facebook posts';
    frame.src = `https://www.facebook.com/plugins/page.php?${query}`;
    feed.replaceChildren(frame);
    frame.focus();
  });
}
