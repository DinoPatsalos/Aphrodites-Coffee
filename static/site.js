// Close the mobile menu after choosing a link.
const menu = document.querySelector('.menu');
menu?.addEventListener('click', (e) => {
  if (e.target.closest('a')) menu.open = false;
});

// Gallery viewer. Without JavaScript the photos simply open as images.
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
