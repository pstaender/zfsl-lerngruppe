'use strict';

// Gemeinsame Navigation: liegt fest oben rechts. Ein modaler <dialog> liegt in der obersten Ebene
// und macht den Rest der Seite inert, deshalb wandert die Navigation in den jeweils geöffneten Dialog.
// Hat der Dialog ein Element mit [data-nav-slot], kommt sie dort hinein (im Fluss statt fest).
{
  const nav = document.querySelector('.site-nav');
  const home = nav?.parentElement;
  const anchor = nav?.nextSibling;

  const place = () => {
    const open = [...document.querySelectorAll('dialog[open]')].at(-1);
    if (open) {
      (open.querySelector('[data-nav-slot]') ?? open).append(nav);
    } else if (nav.parentElement !== home) {
      home.insertBefore(nav, anchor);
    }
  };

  if (nav) {
    const observer = new MutationObserver(place);
    document.querySelectorAll('dialog').forEach((d) => observer.observe(d, { attributeFilter: ['open'] }));
  }
}
