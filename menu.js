// ===== Tuboclair — script commun (toutes les pages) =====
(function () {
  // Année du footer
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Menu burger coulissant
  var burger = document.getElementById('burger');
  var menu = document.getElementById('slide-menu');
  var overlay = document.getElementById('menu-overlay');
  var closeBtn = document.getElementById('menu-close');

  function openMenu() {
    if (!menu || !overlay) return;
    overlay.hidden = false;
    requestAnimationFrame(function () {
      menu.classList.add('open');
      overlay.classList.add('show');
    });
    if (burger) burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  }
  function closeMenu() {
    if (!menu || !overlay) return;
    menu.classList.remove('open');
    overlay.classList.remove('show');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    setTimeout(function () { overlay.hidden = true; }, 280);
  }
  if (burger) burger.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  // Champ "ajouter une photo" : affiche le nom du fichier choisi
  var fileInput = document.getElementById('photo-input');
  var fileName = document.getElementById('photo-name');
  if (fileInput && fileName) {
    fileInput.addEventListener('change', function () {
      fileName.textContent = (fileInput.files && fileInput.files.length)
        ? fileInput.files[0].name : 'Aucun fichier choisi';
    });
  }
})();

// ===== Bulle WhatsApp flottante (toutes les pages) =====
(function () {
  // ⚠️ Mets ton numéro au format international SANS le "+" ni espaces.
  //    Ex. France : 33612345678  (33 + le numéro sans le 0 initial)
  var WHATSAPP_NUMBER = '33660814523';
  var MESSAGE = "Bonjour, j'ai une question sur le déboucheur Tuboclair";
  if (!WHATSAPP_NUMBER || WHATSAPP_NUMBER.indexOf('X') !== -1) return; // caché tant que non renseigné
  var a = document.createElement('a');
  a.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(MESSAGE);
  a.target = '_blank'; a.rel = 'noopener';
  a.className = 'wa-float';
  a.setAttribute('aria-label', 'Discuter sur WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 32 32" width="30" height="30" fill="#fff" aria-hidden="true"><path d="M16 .5C7.4.5.5 7.4.5 16c0 2.8.7 5.4 2 7.7L.5 31.5l8-2c2.2 1.2 4.8 1.9 7.5 1.9 8.6 0 15.5-6.9 15.5-15.5S24.6.5 16 .5zm0 28.2c-2.5 0-4.8-.7-6.8-1.8l-.5-.3-4.7 1.2 1.3-4.6-.3-.5C3.9 20.8 3.2 18.5 3.2 16 3.2 8.9 8.9 3.2 16 3.2 23.1 3.2 28.8 8.9 28.8 16S23.1 28.7 16 28.7zm7.4-9.6c-.4-.2-2.4-1.2-2.7-1.3-.4-.1-.6-.2-.9.2-.3.4-1 1.3-1.2 1.5-.2.2-.4.3-.8.1-.4-.2-1.7-.6-3.2-2-1.2-1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8.2-.2.4-.4.5-.7.2-.2.2-.4.4-.7.1-.3 0-.5 0-.7-.1-.2-.9-2.1-1.2-2.9-.3-.8-.6-.7-.9-.7h-.7c-.2 0-.6.1-1 .5s-1.4 1.3-1.4 3.3 1.5 3.9 1.7 4.1c.2.2 2.9 4.5 7.1 6.3 1 .4 1.8.7 2.4.9 1 .3 1.9.3 2.6.2.8-.1 2.4-1 2.8-1.9.3-.9.3-1.7.2-1.9-.1-.2-.3-.3-.7-.5z"/></svg>';
  document.body.appendChild(a);
})();
