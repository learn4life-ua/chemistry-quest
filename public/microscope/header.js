// Standalone counterpart of the SPA HubMenu component.
(() => {
  const trigger = document.querySelector('.hub-menu-trigger');
  const dialog = document.getElementById('hub-menu');
  if (!trigger || !dialog) return;
  const close = () => dialog.close();
  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add('hub-menu-open');
    trigger.setAttribute('aria-expanded', 'true');
  });
  dialog.querySelector('.hub-menu-close').addEventListener('click', close);
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('hub-menu-open');
    trigger.focus();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  dialog.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
})();
