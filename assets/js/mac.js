(() => {
  const dialog = document.querySelector('#mac-picker');
  if (!dialog || !dialog.showModal) return;
  document.querySelectorAll('[data-mac]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    dialog.showModal();
  }));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();
