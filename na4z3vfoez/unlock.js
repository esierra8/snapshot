(() => {
  'use strict';
  const form = document.getElementById('unlock');
  const input = document.getElementById('pw');
  const msg = document.getElementById('msg');
  const button = form.querySelector('button');
  const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function open(password) {
    const p = window.__SNAPSHOT_PAYLOAD__;
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(p.salt), iterations: p.iterations },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(p.iv) }, key, bytes(p.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  function start(app) {
    document.querySelector('link[href="unlock.css"]').remove();
    const style = document.createElement('style');
    style.textContent = app.css;
    document.head.appendChild(style);
    document.body.innerHTML = '<div id="root"></div>';
    const url = URL.createObjectURL(new Blob([app.js], { type: 'text/javascript' }));
    const script = document.createElement('script');
    script.type = 'module';
    script.src = url;
    document.body.appendChild(script);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!window.crypto || !crypto.subtle) { msg.textContent = 'This browser cannot unlock the page. Este navegador no puede abrir la página.'; return; }
    button.disabled = true;
    msg.style.color = '#4b5563';
    msg.textContent = 'Unlocking… · Abriendo…';
    try {
      const app = await open(input.value);
      input.value = '';
      start(app);
    } catch {
      msg.style.color = '';
      msg.textContent = 'Wrong password. · Contraseña incorrecta.';
      button.disabled = false;
      input.select();
    }
  });
})();
