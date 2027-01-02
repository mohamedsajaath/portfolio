/* Booking a call. Every link to the calendar opens it in a pop-up on the page instead of a new tab.
   Without this file, or with Ctrl, Cmd or Shift held, the links simply lead to the calendar. */
(() => {
  'use strict';
  const HOST = 'calendar.sajaath.com', PAGE = `https://${HOST}/call`;
  if (!window.HTMLDialogElement) return;
  let dialog;

  const build = () => {
    const style = document.createElement('style');
    style.textContent = `
      .call-modal { box-sizing: border-box; width: min(1180px, calc(100% - 48px)); max-width: none; height: min(calc(100dvh - 48px), 1000px); max-height: none; margin: auto; padding: 0; border: 1px solid rgba(243, 240, 232, .18); border-radius: 24px; background: #141413; color: #f3f0e8; overflow: hidden; }
      .call-modal[open] { display: flex; flex-direction: column; animation: call-in .45s cubic-bezier(.2, .8, .2, 1); }
      .call-modal::backdrop { background: rgba(13, 13, 12, .72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
      .call-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 10px 14px 10px 24px; border-bottom: 1px solid rgba(243, 240, 232, .1); }
      .call-head h2 { margin: 0; font: 500 12px/1.4 "JetBrains Mono", ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; color: #c1ff72; }
      .call-close { display: grid; place-items: center; flex: none; width: 44px; height: 44px; padding: 0; border: 1px solid rgba(243, 240, 232, .18); border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: background .3s, color .3s, border-color .3s; }
      .call-close:hover { background: #c1ff72; border-color: #c1ff72; color: #0d0d0c; }
      .call-close:focus-visible { outline: 2px solid #c1ff72; outline-offset: 3px; }
      .call-body { position: relative; flex: 1; min-height: 0; }
      .call-body p { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; font: 400 13px/1.4 "JetBrains Mono", ui-monospace, monospace; pointer-events: none; transition: opacity .4s; }
      .call-body.is-loaded p { opacity: 0; }
      .call-body iframe { position: relative; display: block; width: 100%; height: 100%; border: 0; }
      html.call-open { overflow: hidden; }
      @keyframes call-in { from { opacity: 0; transform: translateY(24px) scale(.98); } }
      @media (max-width: 600px) { .call-modal { width: 100%; height: 97dvh; margin: auto 0 0; border-radius: 22px 22px 0 0; border-bottom: 0; } }
      @media (prefers-reduced-motion: reduce) { .call-modal[open] { animation: none; } }`;
    document.head.append(style);
    dialog = document.createElement('dialog');
    dialog.className = 'call-modal';
    dialog.setAttribute('aria-labelledby', 'callTitle');
    dialog.innerHTML = `<div class="call-head"><h2 id="callTitle">Book a call</h2><button class="call-close" type="button" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <div class="call-body"><p>Loading calendar...</p><iframe title="Book a call" src="${PAGE}"></iframe></div>`;
    const body = dialog.querySelector('.call-body');
    dialog.querySelector('iframe').addEventListener('load', () => body.classList.add('is-loaded'), { once: true });
    dialog.querySelector('.call-close').addEventListener('click', () => dialog.close());
    // a click on the dimmed page around it closes it
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => document.documentElement.classList.remove('call-open'));
    document.body.append(dialog);
  };

  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!link || link.hostname !== HOST || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!dialog) build();
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('call-open');
  });
})();
