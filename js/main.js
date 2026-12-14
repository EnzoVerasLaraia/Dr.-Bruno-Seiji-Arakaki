(() => {
  const WA_NUMBER = '5567999381921';
  const WA_DEFAULT = 'Olá, Dr. Bruno! Vi o site e gostaria de agendar uma consulta.';

  /* ---------- Links de WhatsApp com mensagem pronta ---------- */
  const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  document.querySelectorAll('[data-wa]').forEach((a) => {
    const { topic, msg } = a.dataset;
    let text = WA_DEFAULT;
    if (msg) text = msg;
    else if (topic) text = `Olá, Dr. Bruno! Vi o site e gostaria de agendar uma consulta para conversar sobre ${topic}.`;
    a.href = waLink(text);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Entrada do hero ---------- */
  const start = () => requestAnimationFrame(() => document.documentElement.classList.add('is-ready'));
  const heroImg = document.querySelector('.hero__photo img');
  const imgReady = heroImg && !heroImg.complete
    ? new Promise((r) => { heroImg.addEventListener('load', r, { once: true }); heroImg.addEventListener('error', r, { once: true }); })
    : Promise.resolve();
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  // espera fonte e foto, mas nunca mais que 900ms
  Promise.race([Promise.all([fontsReady, imgReady]), new Promise((r) => setTimeout(r, 900))]).then(start);

  /* ---------- Cabeçalho sólido + barra fixa no mobile ---------- */
  const topbar = document.querySelector('[data-topbar]');
  const dock = document.querySelector('[data-dock]');
  const dockLink = dock.querySelector('a');
  const hero = document.querySelector('.hero');
  const ends = [document.querySelector('.pick__bar'), document.querySelector('.card-info'), document.querySelector('.footer')];

  let heroVisible = true;
  const endVisible = new Set();

  const syncChrome = () => {
    topbar.classList.toggle('is-solid', window.scrollY > 24);
    const showDock = !heroVisible && endVisible.size === 0;
    dock.classList.toggle('is-visible', showDock);
    dock.setAttribute('aria-hidden', String(!showDock));
    dockLink.tabIndex = showDock ? 0 : -1;
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; syncChrome(); }, { rootMargin: '-35% 0px 0px 0px' }).observe(hero);
    const endIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? endVisible.add(e.target) : endVisible.delete(e.target)));
      syncChrome();
    });
    ends.forEach((el) => el && endIo.observe(el));
  }
  window.addEventListener('scroll', () => topbar.classList.toggle('is-solid', window.scrollY > 24), { passive: true });
  syncChrome();

  /* ---------- O que você tem sentido (seleção → mensagem pronta) ---------- */
  const tiles = [...document.querySelectorAll('.tile')];
  const pickCta = document.querySelector('[data-pick-cta]');
  const pickLabel = document.querySelector('[data-pick-label]');
  const pickSummary = document.querySelector('[data-pick-summary]');
  const EMPTY_SUMMARY = pickSummary.textContent;

  const joinPt = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} e ${list[list.length - 1]}`);

  const syncPick = () => {
    const chosen = tiles.filter((t) => t.getAttribute('aria-pressed') === 'true');
    if (!chosen.length) {
      pickSummary.textContent = EMPTY_SUMMARY;
      pickLabel.textContent = 'Conversar pelo WhatsApp';
      pickCta.href = waLink(WA_DEFAULT);
      return;
    }
    const names = chosen.map((t) => t.querySelector('.tile__name').textContent);
    const topics = chosen.map((t) => t.dataset.topic);
    pickSummary.innerHTML = `Você marcou: <strong>${joinPt(names)}</strong>`;
    pickLabel.textContent = 'Enviar e agendar';
    pickCta.href = waLink(`Olá, Dr. Bruno! Vi o site e gostaria de agendar uma consulta. Tenho sentido: ${joinPt(topics)}.`);
  };

  tiles.forEach((t) => t.addEventListener('click', () => {
    t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
    syncPick();
  }));

  /* ---------- Ano ---------- */
  const y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
