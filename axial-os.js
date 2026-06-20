// Terra Axial // Mutantes // AXIAL OS experimental layer
// Roda apenas no site externo carregado pelo iframe.
(function(){
  const root = document.documentElement;
  root.classList.add('axial-os');
  const $ = (sel, ctx=document) => ctx.querySelector(sel);
  const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
  const packages = $$('.package-block');
  const links = $$('.left-summary-link');
  let currentFilter = 'all';

  const normalize = text => (text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

  function toast(message){
    let el = $('.os-toast');
    if(!el){ el = document.createElement('div'); el.className = 'os-toast'; document.body.appendChild(el); }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('is-visible'), 1800);
  }

  function boot(){
    const el = document.createElement('div');
    el.className = 'os-boot';
    el.innerHTML = `<div class="os-boot-card" role="status" aria-live="polite">
      <div class="os-boot-kicker">Terra Axial // Sistema externo habilitado</div>
      <div class="os-boot-title">AXIAL OS</div>
      <div class="os-boot-sub">Indexando ${packages.length} registros mutantes, imagens, níveis e protocolos HAMMER...</div>
      <div class="os-boot-bar"><i></i></div>
    </div>`;
    document.body.appendChild(el);
    window.addEventListener('load', () => setTimeout(() => el.classList.add('is-hidden'), 650));
  }

  function progress(){
    const bar = document.createElement('div');
    bar.className = 'os-progress';
    document.body.appendChild(bar);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      bar.style.width = ((scrollY / max) * 100).toFixed(2) + '%';
    };
    addEventListener('scroll', update, {passive:true});
    addEventListener('resize', update);
    update();
  }

  function classify(pkg){
    const tag = normalize(($('.pkg-header-tags', pkg)||{}).textContent || '');
    if(tag.includes('vaga unica')) return 'vaga';
    if(tag.includes('form/merc')) return 'formmerc';
    if(tag.includes('formulario') || tag.includes('form')) return 'form';
    if(tag.includes('livre')) return 'livre';
    return 'outro';
  }

  function commandCenter(){
    packages.forEach(pkg => {
      pkg.dataset.kind = classify(pkg);
      pkg.dataset.search = normalize(pkg.textContent);
    });
    const command = document.createElement('section');
    command.className = 'os-command';
    command.innerHTML = `<div class="os-search-wrap"><input id="os-search" type="search" placeholder="Buscar pacote, poder, classe, preço ou protocolo..." autocomplete="off" aria-label="Buscar pacotes mutantes"></div>
      <button type="button" data-filter="all" class="is-active">Todos</button>
      <button type="button" data-filter="livre">Livre</button>
      <button type="button" data-filter="formmerc">Form/Merc</button>
      <button type="button" class="os-extra" id="os-compact">Modo Leitura</button>
      <div class="os-count"><span id="os-count">${packages.length}</span> / ${packages.length} ativos</div>`;
    ($('.cosmic-rule') || $('header')).insertAdjacentElement('afterend', command);
    const empty = document.createElement('div');
    empty.className = 'os-empty';
    empty.textContent = 'Nenhum registro encontrado no índice mutante.';
    $('.packages-list').prepend(empty);

    const input = $('#os-search');
    const count = $('#os-count');
    const filterButtons = $$('[data-filter]', command);
    function apply(){
      const q = normalize(input.value.trim());
      let visible = 0;
      packages.forEach(pkg => {
        const matchSearch = !q || pkg.dataset.search.includes(q);
        const matchFilter = currentFilter === 'all' || pkg.dataset.kind === currentFilter;
        const show = matchSearch && matchFilter;
        pkg.classList.toggle('is-hidden', !show);
        if(show) visible++;
      });
      count.textContent = visible;
      empty.classList.toggle('is-visible', visible === 0);
    }
    input.addEventListener('input', apply);
    filterButtons.forEach(btn => btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterButtons.forEach(b => b.classList.toggle('is-active', b === btn));
      apply();
      toast('Filtro aplicado: ' + btn.textContent.trim());
    }));
    $('#os-compact').addEventListener('click', e => {
      root.classList.toggle('os-compact');
      e.currentTarget.classList.toggle('is-active', root.classList.contains('os-compact'));
      toast(root.classList.contains('os-compact') ? 'Modo leitura compacta ativado' : 'Modo leitura completa ativado');
    });
    addEventListener('keydown', e => {
      if(e.key === '/' && document.activeElement !== input){ e.preventDefault(); input.focus(); }
      if(e.key === 'Escape' && document.activeElement === input){ input.value=''; input.blur(); apply(); }
    });
    apply();
  }

  function reveal(){
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => { if(entry.isIntersecting) entry.target.classList.add('is-visible'); });
    }, {threshold:.08, rootMargin:'0px 0px -8% 0px'});
    packages.forEach(pkg => io.observe(pkg));
  }

  function activeTracker(){
    const card = document.createElement('div');
    card.className = 'os-active-card';
    card.innerHTML = '<span>Registro ativo</span><strong>Mutantes</strong>';
    const dock = document.createElement('div');
    dock.className = 'os-dock';
    dock.innerHTML = '<button type="button" id="os-top" title="Voltar ao topo">↑</button>';
    dock.prepend(card);
    document.body.appendChild(dock);
    $('#os-top').addEventListener('click', () => scrollTo({top:0, behavior:'smooth'}));

    const map = new Map(links.map(a => [a.getAttribute('href')?.slice(1), a]));
    const io = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
      if(!visible) return;
      const id = visible.target.id;
      packages.forEach(p => p.classList.toggle('is-active-package', p.id === id));
      links.forEach(a => a.classList.toggle('is-active', a === map.get(id)));
      const title = $('.pkg-title', visible.target)?.textContent || id;
      const sub = $('.pkg-header-tags', visible.target)?.textContent.replace(/\s+/g,' ').trim() || 'Registro';
      card.innerHTML = `<span>${sub}</span><strong>${title}</strong>`;
    }, {threshold:[.16,.32,.48], rootMargin:'-18% 0px -55% 0px'});
    packages.forEach(pkg => io.observe(pkg));
  }

  function cardFX(){
    packages.forEach(pkg => {
      pkg.addEventListener('pointermove', e => {
        const r = pkg.getBoundingClientRect();
        pkg.style.setProperty('--mx', ((e.clientX - r.left) / Math.max(1,r.width) * 100).toFixed(1) + '%');
        pkg.style.setProperty('--my', ((e.clientY - r.top) / Math.max(1,r.height) * 100).toFixed(1) + '%');
      });
      const card = $('.dynamic-card', pkg);
      if(!card) return;
      card.addEventListener('pointermove', e => {
        if(matchMedia('(max-width: 860px)').matches) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `rotateY(${x*8}deg) rotateX(${-y*7}deg) translateY(-5px)`;
      });
      card.addEventListener('pointerleave', () => card.style.transform = '');
    });
  }

  function levelPulse(){
    $$('input.lvl-radio').forEach(input => input.addEventListener('change', () => {
      const section = input.closest('.leveling-section');
      const active = section && $('.level-content:not([style])', section);
      const level = input.id.split('-').pop();
      const content = section && $('.content-' + level, section);
      if(content){
        content.classList.remove('is-pulsing');
        void content.offsetWidth;
        content.classList.add('is-pulsing');
      }
    }));
  }

  function linkSmooth(){
    links.forEach(a => a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth', block:'start'}); history.replaceState(null,'',a.getAttribute('href')); }
    }));
  }

  boot(); progress(); commandCenter(); reveal(); activeTracker(); cardFX(); levelPulse(); linkSmooth();
})();
