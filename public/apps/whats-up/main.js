(() => {
  'use strict';

  const LINKS = {
    download: 'https://github.com/satyam-mishra-pce/whats-up/releases/latest/download/WhatsUp-1.0.0.dmg',
    github: 'https://github.com/satyam-mishra-pce/whats-up',
    contributing: 'https://github.com/satyam-mishra-pce/whats-up/blob/main/CONTRIBUTING.md',
  };

  // ---------------------------------------------------------------- helpers

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = reduceQuery.matches;
  reduceQuery.addEventListener('change', (e) => { reduce = e.matches; });

  function inView(el, cb, rootMargin = '0px') {
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => cb(e.isIntersecting, e));
    }, { rootMargin });
    io.observe(el);
    return io;
  }

  let toastTimer = 0;
  function toast(message) {
    const el = $('[data-toast]');
    if (!el) return;
    clearTimeout(toastTimer);
    el.textContent = message;
    el.classList.remove('leaving');
    el.hidden = false;
    toastTimer = setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => { el.hidden = true; el.classList.remove('leaving'); }, 260);
    }, 2800);
  }

  function applyLinks() {
    $$('[data-link]').forEach((a) => {
      const key = a.dataset.link;
      if (LINKS[key]) {
        a.href = LINKS[key];
        if (key === 'github' || key === 'contributing') {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
      }
    });
    const repoSpan = $('[data-repo-url]');
    if (repoSpan && LINKS.github) repoSpan.textContent = LINKS.github;
  }
  applyLinks();

  // ---------------------------------------------------------------- scroll reveal

  const reveals = $$('.reveal');
  if (reveals.length) {
    const rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          rio.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => rio.observe(el));
  }

  // ---------------------------------------------------------------- nav theme

  const nav = $('[data-nav]');
  const themedSections = $$('main > section[data-theme], footer[data-theme]');
  function updateNav() {
    if (!nav || !themedSections.length) return;
    const y = 26;
    let theme = 'dark';
    for (const s of themedSections) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { theme = s.dataset.theme; break; }
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
      theme = themedSections[themedSections.length - 1].dataset.theme;
    }
    nav.classList.toggle('theme-light', theme === 'light');
    nav.classList.toggle('theme-dark', theme !== 'light');
  }

  // ---------------------------------------------------------------- hero readout + tilt

  const readoutMem = $('[data-readout-mem]');
  const readoutCpu = $('[data-readout-cpu]');
  if (readoutMem && readoutCpu && !reduce) {
    const samples = [
      ['10.0 GB', '21%'],
      ['10.1 GB', '24%'],
      ['10.2 GB', '34%'],
      ['10.0 GB', '27%'],
      ['9.9 GB', '19%'],
      ['10.0 GB', '22%'],
    ];
    let idx = 0;
    setInterval(() => {
      if (document.hidden) return;
      idx = (idx + 1) % samples.length;
      readoutMem.textContent = samples[idx][0];
      readoutCpu.textContent = samples[idx][1];
    }, 1800);
  }

  const heroShot = $('[data-hero-shot]');
  const tiltFrame = $('[data-tilt]');
  const callouts = $('.callouts', heroShot || document);
  let calloutsShown = false;

  function updateHeroTilt() {
    if (!tiltFrame) return;
    if (reduce) {
      tiltFrame.style.setProperty('--t', '0');
      if (callouts && !calloutsShown) { callouts.classList.add('in'); calloutsShown = true; }
      return;
    }
    const r = tiltFrame.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const progress = clamp((vh * 0.85 - r.top) / (vh * 0.55), 0, 1);
    const t = 1 - progress;
    tiltFrame.style.setProperty('--t', t.toFixed(4));
    if (callouts && !calloutsShown && progress > 0.65) {
      callouts.classList.add('in');
      calloutsShown = true;
    }
  }

  // ---------------------------------------------------------------- why: Activity Monitor vs WhatsUp

  const versus = $('[data-versus]');
  if (versus) {
    const win = $('[data-win]', versus);
    const rowsEl = $('[data-rows]', versus);
    const rpmEl = $('[data-rpm]', versus);
    const btns = $$('[data-vs]', versus);

    // Every item exists in the DOM; switching modes moves, indents, reveals or fades each row smoothly.
    const ITEMS = [
      // Harness / agent group headers (shown only in WhatsUp)
      { id: 'h-t3', head: true, lv: 0, ico: 'i-layers', wu: 'T3 Code', sub: 'Harness · 1 agent', cpu: '11.4%', mem: '1.2 GB', bar: 0.72, wuY: 0 },
      { id: 'h-codex', head: true, lv: 1, ico: 'i-term', wu: 'Codex', sub: 'gpt-5-codex · api-gateway', cpu: '11.0%', mem: '1.0 GB', bar: 0.69, wuY: 1 },
      { id: 'p-cargo', am: 'cargo', pid: '49218', ico: 'i-hammer', wu: 'cargo test', sub: 'Build · via bash · 4m 20s', cpu: '9.7%', mem: '725 MB', bar: 0.62, amY: 0, wuY: 2, wuLv: 2 },
      { id: 'p-codex', am: 'node', pid: '49104', ico: 'i-term', wu: 'codex app-server', sub: 'Agent self · api-gateway', cpu: '1.3%', mem: '281 MB', bar: 0.14, amY: 6, wuY: 3, wuLv: 2 },

      { id: 'h-herdr', head: true, lv: 0, ico: 'i-layers', wu: 'Herdr', sub: 'Harness · 2 agents', cpu: '14.5%', mem: '3.0 GB', bar: 0.88, wuY: 4 },
      { id: 'h-claude', head: true, lv: 1, ico: 'i-spark', wu: 'Claude Code', sub: 'claude-opus-4-6 · checkout-ui', cpu: '10.1%', mem: '2.1 GB', bar: 0.65, wuY: 5 },
      { id: 'p-next', am: 'node', pid: '48392', ico: 'i-globe', wu: 'next :3000', sub: 'Dev Server · via zsh · 56m', cpu: '4.5%', mem: '1.2 GB', bar: 0.34, amY: 2, wuY: 6, wuLv: 2 },
      { id: 'p-vitest', am: 'node', pid: '48511', ico: 'i-hammer', wu: 'vitest', sub: 'Test runner · checkout-web', cpu: '3.4%', mem: '553 MB', bar: 0.26, amY: 3, wuY: 7, wuLv: 2 },
      { id: 'p-claude', am: 'node', pid: '48210', ico: 'i-spark', wu: 'claude', sub: 'Agent self · checkout-web', cpu: '2.2%', mem: '393 MB', bar: 0.19, amY: 5, wuY: 8, wuLv: 2 },

      { id: 'p-ollama', am: 'ollama', pid: '41008', ico: 'i-chip', wu: 'Ollama · qwen2.5-coder:7b', sub: 'Local LLM · :11434', cpu: '5.5%', mem: '4.3 GB', bar: 0.40, amY: 1, wuY: 9, wuLv: 0 },
      { id: 'p-vite', am: 'node', pid: '44901', ico: 'i-alert', wu: 'vite :5173', sub: 'Orphaned · Claude Code exited 4m ago', cpu: '0.8%', mem: '412 MB', bar: 0.08, amY: 7, wuY: 10, wuLv: 0, orphan: true },

      // System noise (shown only in Activity Monitor)
      { id: 's-ws', am: 'WindowServer', pid: '198', cpu: '3.1%', mem: '640 MB', amY: 4, noise: true },
      { id: 's-kern', am: 'kernel_task', pid: '0', cpu: '1.9%', mem: '1.8 GB', amY: 8, noise: true },
      { id: 's-mds', am: 'mds_stores', pid: '412', cpu: '0.6%', mem: '290 MB', amY: 9, noise: true },
      { id: 's-saf', am: 'com.apple.WebKit', pid: '12094', cpu: '0.4%', mem: '810 MB', amY: 10, noise: true },
    ];

    const ROW_COUNT = 11;
    rowsEl.style.height = `calc(${ROW_COUNT} * var(--rh))`;

    const rowNodes = ITEMS.map((it) => {
      const el = document.createElement('div');
      el.className = 'row' + (it.head ? ` is-head lv${it.lv}` : '') + (it.orphan ? ' is-orphan' : '');
      el.innerHTML = `
        <div class="r-main">
          <span class="r-ico" aria-hidden="true">
            <svg class="i am"><use href="#i-exec"/></svg>
            <svg class="i wu"><use href="#${it.ico || 'i-exec'}"/></svg>
          </span>
          <div class="r-text">
            <p class="r-l1"><span class="am">${esc(it.am || '')}</span><span class="wu">${esc(it.wu || '')}</span></p>
            <p class="r-l2">${esc(it.sub || '')}</p>
          </div>
        </div>
        <div class="r-pid">
          <span class="am tnum">${esc(it.pid || '')}</span>
          <span class="wu meter"><i style="--v:${it.bar || 0}"></i></span>
        </div>
        <span class="r-cpu tnum">${esc(it.cpu)}</span>
        <span class="r-mem tnum">${esc(it.mem)}</span>
      `;
      rowsEl.appendChild(el);
      return { it, el };
    });

    let mode = 'am';
    let userClicked = false;

    function layoutVersus(nextMode) {
      mode = nextMode;
      win.dataset.mode = mode;
      btns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.vs === mode)));

      rowNodes.forEach(({ it, el }, idx) => {
        const isAM = mode === 'am';
        const hidden = isAM ? Boolean(it.head) : Boolean(it.noise);
        const y = isAM ? (it.amY ?? it.wuY ?? 0) : (it.wuY ?? it.amY ?? 0);
        const lv = isAM ? 0 : (it.head ? it.lv : (it.wuLv || 0));
        el.classList.toggle('is-hidden', hidden);
        el.style.setProperty('--y', String(y));
        el.style.setProperty('--ind', `${lv * 22}px`);
        el.style.setProperty('--dl', `${(idx % 6) * 0.025}s`);
      });
    }

    layoutVersus('am');

    btns.forEach((b) => {
      b.addEventListener('click', () => {
        userClicked = true;
        layoutVersus(b.dataset.vs);
      });
    });

    // Gently switch to WhatsUp once when the visitor scrolls into the section so the transformation is seen immediately.
    let autoDone = false;
    inView(versus, (vis) => {
      if (vis && !autoDone && !userClicked && !reduce) {
        autoDone = true;
        setTimeout(() => {
          if (!userClicked) layoutVersus('wu');
        }, 1400);
      }
    }, '-15% 0px -15% 0px');

    if (rpmEl && !reduce) {
      let rpmBase = 5200;
      setInterval(() => {
        if (document.hidden) return;
        const delta = Math.round((Math.random() - 0.5) * 90);
        rpmEl.textContent = (rpmBase + delta).toLocaleString();
      }, 900);
    }
  }

  // ---------------------------------------------------------------- how it works (sticky trace)

  const howTrack = $('[data-how]');
  const trace = $('[data-trace]');
  const field = $('[data-field]');
  const stepBtns = $$('[data-steps] [data-step]');
  const stepLis = $$('[data-steps] .step');
  const progBars = $$('.progress i', trace || document);
  const traceLines = $$('.trace-lines path', trace || document);
  const traceModel = $('.trace-model', trace || document);

  let currentStep = -1;
  let tcNodes = [];

  if (howTrack && trace && field) {
    const NODES = [
      { id: 'herdr', raw: 'Herdr', nice: 'Herdr', sub: 'Harness', ico: 'i-layers', val: '', chain: 0, sx: 8, sy: 5 },
      { id: 'claude', raw: 'claude', nice: 'Claude Code', sub: 'Agent', ico: 'i-spark', val: '2.2%', chain: 1, sx: 54, sy: 23 },
      { id: 'zsh', raw: 'zsh', nice: 'zsh', sub: 'Shell', ico: 'i-term', val: '', chain: 2, sx: 6, sy: 64 },
      { id: 'node', raw: 'node', nice: 'next :3000', sub: 'Dev Server', ico: 'i-globe', val: '4.5%', ram: '1.2 GB', chain: 3, sx: 52, sy: 63, pick: true },
      // Surrounding noise processes that fade away once the lineage is traced
      { id: 'n1', raw: 'node', ico: 'i-exec', val: '3.4%', sx: 60, sy: 4 },
      { id: 'n2', raw: 'cargo', ico: 'i-exec', val: '9.7%', sx: 4, sy: 25 },
      { id: 'n3', raw: 'ollama', ico: 'i-exec', val: '5.5%', sx: 66, sy: 43 },
      { id: 'n4', raw: 'vite', ico: 'i-exec', val: '0.8%', sx: 14, sy: 84 },
      { id: 'n5', raw: 'python3', ico: 'i-exec', val: '1.1%', sx: 58, sy: 83 },
      { id: 'n6', raw: 'WindowServer', ico: 'i-exec', val: '3.1%', sx: 8, sy: 44 },
    ];

    tcNodes = NODES.map((n) => {
      const el = document.createElement('div');
      el.className = 'tc';
      el.innerHTML = `
        <span class="r-ico" aria-hidden="true"><svg class="i"><use href="#${n.ico}"/></svg></span>
        <span class="tc-name">
          <span class="tc-raw">${esc(n.raw)}</span>
          <span class="tc-nice">${esc(n.nice || n.raw)}</span>
        </span>
        <span class="tc-sub">${esc(n.sub || '')}</span>
        <span class="tc-val">${esc(n.val || '')}</span>
      `;
      field.appendChild(el);
      return { n, el, valEl: $('.tc-val', el) };
    });

    function layoutTrace(step) {
      const fw = field.clientWidth || 500;
      const fh = field.clientHeight || 380;
      const compact = fw < 420;
      const chainCoords = [
        { x: compact ? 8 : 20, y: step === 3 ? 6 : 16 },
        { x: compact ? 22 : 52, y: step === 3 ? 62 : 96 },
        { x: compact ? 36 : 84, y: step === 3 ? 118 : 176 },
        { x: compact ? 50 : 116, y: step === 3 ? 174 : 256 },
      ];

      tcNodes.forEach(({ n, el, valEl }) => {
        const inChain = typeof n.chain === 'number';
        if (step === 0) {
          el.classList.remove('is-gone', 'is-named', 'is-pick', 'is-ram');
          el.style.left = `${(n.sx / 100) * Math.max(200, fw - 140)}px`;
          el.style.top = `${(n.sy / 100) * Math.max(200, fh - 54)}px`;
          valEl.textContent = n.val || '';
        } else {
          if (!inChain) {
            el.classList.add('is-gone');
            el.classList.remove('is-named', 'is-pick');
          } else {
            const pt = chainCoords[n.chain];
            el.classList.remove('is-gone');
            el.classList.add('is-named');
            el.classList.toggle('is-pick', Boolean(n.pick));
            el.style.left = `${pt.x}px`;
            el.style.top = `${pt.y}px`;
            if (step === 3 && n.ram) {
              el.classList.add('is-ram');
              valEl.textContent = n.ram;
            } else {
              el.classList.remove('is-ram');
              valEl.textContent = n.val || '';
            }
          }
        }
      });

      const traceSvg = $('.trace-lines', trace);

      // Draw crisp 1.5px pixel-space L-connectors with rounded corners behind the pills
      if (traceSvg && traceLines.length >= 3 && fw > 0 && fh > 0) {
        traceSvg.setAttribute('viewBox', `0 0 ${fw} ${fh}`);
        const r = 10;
        for (let i = 0; i < 3; i++) {
          const a = chainCoords[i];
          const b = chainCoords[i + 1];
          const x1 = a.x + 22;
          const y1 = a.y + 44;
          const x2 = b.x;
          const y2 = b.y + 22;
          const rad = Math.min(r, Math.max(0, y2 - y1), Math.max(0, x2 - x1));
          traceLines[i].setAttribute(
            'd',
            `M ${x1.toFixed(1)} ${y1.toFixed(1)} V ${(y2 - rad).toFixed(1)} Q ${x1.toFixed(1)} ${y2.toFixed(1)} ${(x1 + rad).toFixed(1)} ${y2.toFixed(1)} H ${x2.toFixed(1)}`
          );
        }
      }

      // Position model pill cleanly to the right of Claude Code (chain index 1) and connect them
      function placeModel() {
        if (!traceModel) return;
        const cPt = chainCoords[1];
        const claudeNode = tcNodes.find((t) => t.n.id === 'claude');
        const claudeW = claudeNode ? claudeNode.el.offsetWidth : 210;
        const claudeRight = cPt.x + Math.max(190, claudeW);
        const gap = compact ? 12 : 30;
        const modelW = traceModel.offsetWidth || 190;
        const left = compact ? Math.max(12, fw - modelW - 4) : Math.min(fw - modelW - 4, claudeRight + gap);
        traceModel.style.left = `${left + 22}px`;
        traceModel.style.top = `${cPt.y + 22}px`;
        if (traceLines[3]) {
          if (left > claudeRight + 6) {
            const y = cPt.y + 22;
            traceLines[3].setAttribute('d', `M ${claudeRight.toFixed(1)} ${y.toFixed(1)} H ${left.toFixed(1)}`);
          } else {
            traceLines[3].setAttribute('d', '');
          }
        }
      }
      placeModel();
      if (step >= 1) setTimeout(placeModel, 450);
    }

    function setStep(step, progressInStep) {
      step = clamp(step, 0, 3);
      if (step !== currentStep) {
        currentStep = step;
        trace.dataset.step = String(step);
        stepLis.forEach((li, i) => li.classList.toggle('is-active', i === step));
        layoutTrace(step);
      }
      progBars.forEach((bar, i) => {
        const fill = i < step ? 1 : i > step ? 0 : progressInStep;
        bar.style.transform = `scaleX(${fill.toFixed(4)})`;
      });
    }

    function updateHow() {
      const r = howTrack.getBoundingClientRect();
      const span = howTrack.offsetHeight - window.innerHeight;
      if (span <= 0) { setStep(0, 1); return; }
      const p = clamp(-r.top / span, 0, 0.9999);
      const raw = p * 4;
      const step = Math.floor(raw);
      setStep(step, raw - step);
    }

    stepBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.step);
        const span = howTrack.offsetHeight - window.innerHeight;
        if (span > 0 && !reduce) {
          const top = howTrack.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: top + ((idx + 0.25) / 4) * span, behavior: 'smooth' });
        } else {
          setStep(idx, 1);
        }
      });
    });

    setStep(0, 0);
    window.addEventListener('resize', () => layoutTrace(Math.max(0, currentStep)));
    window.addEventListener('scroll', updateHow, { passive: true });
    updateHow();
  }

  // ---------------------------------------------------------------- agents cycler & marquee

  const cycler = $('[data-cycler]');
  if (cycler) {
    const NAMES = ['Claude Code', 'Codex', 'Cursor', 'Antigravity', 'Ollama', 'Herdr', 'Gemini CLI', 'Windsurf', 'Pi', 'Aider', 'OpenCode'];
    let ci = 0;
    let cyclerOn = false;
    let cyclerTimer = 0;

    function tickCycler() {
      if (!cyclerOn || document.hidden || reduce) return;
      ci = (ci + 1) % NAMES.length;
      const prev = $('.cycler-word:not(.leave)', cycler);
      const next = document.createElement('span');
      next.className = 'cycler-word enter';
      next.textContent = NAMES[ci];
      cycler.appendChild(next);
      if (prev) {
        prev.classList.remove('enter');
        prev.classList.add('leave');
        setTimeout(() => prev.remove(), 550);
      }
      cyclerTimer = setTimeout(tickCycler, 2100);
    }

    inView(cycler, (vis) => {
      cyclerOn = vis;
      clearTimeout(cyclerTimer);
      if (vis && !reduce) cyclerTimer = setTimeout(tickCycler, 1400);
    });
  }

  const mq0 = $('[data-mq="0"]');
  const mq1 = $('[data-mq="1"]');
  if (mq0 && mq1) {
    const ROW0 = [
      ['Claude Code', 'i-spark'], ['Herdr', 'i-layers'], ['Codex', 'i-term'], ['Cursor', 'i-layers'],
      ['Antigravity', 'i-layers'], ['Ollama', 'i-chip'], ['Gemini CLI', 'i-spark'], ['T3 Code', 'i-layers'],
    ];
    const ROW1 = [
      ['Windsurf', 'i-layers'], ['Pi', 'i-spark'], ['llama.cpp', 'i-chip'], ['LM Studio', 'i-chip'],
      ['MLX Server', 'i-chip'], ['Aider', 'i-term'], ['OpenCode', 'i-term'], ['MCP Servers', 'i-plug'],
      ['Goose', 'i-spark'], ['Amp', 'i-spark'], ['Hermes', 'i-spark'], ['GitHub Copilot', 'i-spark'],
    ];
    const fill = (el, items) => {
      const html = items.map(([label, ico]) => `<span><svg class="i"><use href="#${ico}"/></svg>${esc(label)}</span>`).join('');
      el.innerHTML = html + html;
    };
    fill(mq0, ROW0);
    fill(mq1, ROW1);
  }

  // ---------------------------------------------------------------- bento: freeze tile

  const freezeTile = $('[data-freeze]');
  if (freezeTile) {
    const btn = $('[data-fz-btn]', freezeTile);
    const valEl = $('[data-fz-val]', freezeTile);
    const barEl = $('[data-fz-bar]', freezeTile);
    const stateEl = $('[data-fz-state]', freezeTile);
    let frozen = false;
    let raf = 0;
    let current = 94;

    function animateCpu(target) {
      cancelAnimationFrame(raf);
      const start = current;
      const t0 = performance.now();
      const dur = reduce ? 1 : 650;
      const step = (now) => {
        const p = clamp((now - t0) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        current = start + (target - start) * eased;
        valEl.textContent = current < 1 ? '0.0%' : `${Math.round(current)}%`;
        barEl.style.setProperty('--v', (current / 100).toFixed(3));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    btn.addEventListener('click', () => {
      frozen = !frozen;
      freezeTile.classList.toggle('is-frozen', frozen);
      btn.setAttribute('aria-pressed', String(frozen));
      btn.innerHTML = frozen
        ? '<svg class="i" aria-hidden="true"><use href="#i-play"/></svg><span>Resume</span>'
        : '<svg class="i" aria-hidden="true"><use href="#i-snow"/></svg><span>Freeze</span>';
      stateEl.textContent = frozen ? 'Frozen · SIGSTOP' : 'Running';
      animateCpu(frozen ? 0 : 94);
    });
  }

  // ---------------------------------------------------------------- bento: orphan tile

  const orphanTile = $('[data-orphan]');
  if (orphanTile) {
    const cleanBtn = $('[data-or-clean]', orphanTile);
    const countEl = $('[data-or-count]', orphanTile);
    const listEl = $('[data-or-list]', orphanTile);
    const freedEl = $('[data-or-freed]', orphanTile);
    let resetTimer = 0;

    cleanBtn.addEventListener('click', () => {
      const li = $('li', listEl);
      if (!li || li.classList.contains('gone')) return;
      li.classList.add('gone');
      cleanBtn.disabled = true;
      orphanTile.classList.add('is-clean');
      countEl.textContent = '0 orphaned AI processes';
      freedEl.innerHTML = 'Freed <b>412 MB</b>.';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        li.classList.remove('gone');
        cleanBtn.disabled = false;
        orphanTile.classList.remove('is-clean');
        countEl.textContent = '1 orphaned AI process';
        freedEl.textContent = '';
      }, 3600);
    });
  }

  // ---------------------------------------------------------------- bento: guard notification cycle

  const guardNote = $('[data-note]');
  if (guardNote) {
    const ALERTS = [
      ['Runaway AI CPU', 'Codex has held 82% CPU for 20 seconds.'],
      ['Orphaned AI Process', 'vite :5173 has been detached for 5 minutes.'],
      ['Quiet Mode Active', 'Froze 3 heavy AI workloads. Press ⌘⇧F to resume.'],
    ];
    let ai = 0;
    const titleEl = $('.note-title', guardNote);
    const bodyEl = $('.note-body', guardNote);
    guardNote.addEventListener('animationiteration', () => {
      ai = (ai + 1) % ALERTS.length;
      titleEl.textContent = ALERTS[ai][0];
      bodyEl.textContent = ALERTS[ai][1];
    });
  }

  // ---------------------------------------------------------------- bento: command palette

  const palTile = $('[data-palette]');
  if (palTile) {
    const qEl = $('[data-pal-q]', palTile);
    const listEl = $('[data-pal-list]', palTile);
    const SCENES = [
      {
        q: 'next :3000',
        rows: [
          { ico: 'i-globe', t: 'Open next :3000', sub: 'Claude Code · Herdr', kbd: '↵' },
          { ico: 'i-snow', t: 'Freeze next :3000', sub: '4.5% CPU · 1.2 GB', kbd: '⌘F' },
          { ico: 'i-x', t: 'Stop next :3000', sub: 'PID 48392', kbd: '⌘⌫' },
        ],
      },
      {
        q: 'quiet',
        rows: [
          { ico: 'i-snow', t: 'Toggle Quiet Mode', sub: 'Freeze heavy AI workloads', kbd: '⌘⇧F' },
          { ico: 'i-hammer', t: 'Freeze cargo test', sub: 'Codex · 9.7% CPU', kbd: '' },
          { ico: 'i-chip', t: 'Freeze ollama', sub: 'qwen2.5-coder:7b · 4.3 GB', kbd: '' },
        ],
      },
      {
        q: 'orphan',
        rows: [
          { ico: 'i-alert', t: 'Clean 1 orphaned process', sub: 'Frees 412 MB', kbd: '↵' },
          { ico: 'i-globe', t: 'Inspect vite :5173', sub: 'Claude Code exited 4m ago', kbd: '' },
          { ico: 'i-copy', t: 'Copy diagnostic report', sub: 'Secret-free Markdown', kbd: '⌘⇧C' },
        ],
      },
    ];

    function highlight(text, q) {
      const safe = esc(text);
      const token = q.trim().split(/\s+/)[0];
      if (!token) return safe;
      const re = new RegExp(`(${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i');
      return safe.replace(re, '<mark>$1</mark>');
    }

    function renderPal(scene, typed) {
      qEl.textContent = typed;
      listEl.innerHTML = scene.rows.map((r, i) => `
        <li class="${i === 0 ? 'is-sel' : ''}">
          <span class="r-ico" aria-hidden="true"><svg class="i"><use href="#${r.ico}"/></svg></span>
          <span class="pal-t">${highlight(r.t, typed)}</span>
          <span class="pal-sub">${esc(r.sub)}</span>
          ${r.kbd ? `<kbd>${esc(r.kbd)}</kbd>` : ''}
        </li>
      `).join('');
    }

    renderPal(SCENES[0], SCENES[0].q);

    if (!reduce) {
      let si = 0, ci = SCENES[0].q.length, palOn = false, timer = 0;
      function nextScene() {
        if (!palOn || document.hidden) return;
        si = (si + 1) % SCENES.length;
        ci = 0;
        const sc = SCENES[si];
        renderPal(sc, '');
        function typeChar() {
          if (!palOn || document.hidden) return;
          ci++;
          qEl.textContent = sc.q.slice(0, ci);
          if (ci < sc.q.length) {
            timer = setTimeout(typeChar, 75 + Math.random() * 45);
          } else {
            renderPal(sc, sc.q);
            timer = setTimeout(nextScene, 2600);
          }
        }
        timer = setTimeout(typeChar, 220);
      }

      inView(palTile, (vis) => {
        palOn = vis;
        clearTimeout(timer);
        if (vis) timer = setTimeout(nextScene, 2000);
      });
    }
  }

  // ---------------------------------------------------------------- gallery tabs

  const gal = $('[data-gallery]');
  if (gal) {
    const tabs = $$('[data-gal]', gal);
    const items = $$('.gal-item', gal);
    function showGal(i) {
      tabs.forEach((t, idx) => t.setAttribute('aria-selected', String(idx === i)));
      items.forEach((it, idx) => it.classList.toggle('is-on', idx === i));
    }
    tabs.forEach((t, idx) => {
      t.addEventListener('click', () => showGal(idx));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          tabs[next].focus();
          showGal(next);
        }
      });
    });
  }

  // ---------------------------------------------------------------- privacy: count down to zero

  const zeros = $$('[data-zero]');
  if (zeros.length && !reduce) {
    const zio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        zio.unobserve(el);
        const start = Number(el.dataset.zero) || 20;
        const t0 = performance.now();
        const dur = 700;
        const tick = (now) => {
          const p = clamp((now - t0) / dur, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.max(0, Math.round(start * (1 - eased))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    zeros.forEach((z) => zio.observe(z));
  }

  // ---------------------------------------------------------------- terminal copy

  const copyBtn = $('[data-copy]');
  const copySrc = $('[data-copy-src]');
  if (copyBtn && copySrc) {
    let copyTimer = 0;
    copyBtn.addEventListener('click', async () => {
      const text = copySrc.innerText.replace(/^\$\s*/gm, '').trim();
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-check"/></svg><span>Copied</span>';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyBtn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-copy"/></svg><span>Copy</span>';
        }, 1800);
      } catch {
        toast('Could not copy to clipboard.');
      }
    });
  }

  // ---------------------------------------------------------------- faq

  $$('[data-faq] .qa').forEach((qa) => {
    const btn = $('h3 button', qa);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = qa.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // ---------------------------------------------------------------- download sheet

  const sheet = $('[data-sheet]');
  if (sheet) {
    const closeBtns = $$('[data-sheet-close]', sheet);
    const stepAsk = $('[data-sheet-step="ask"]', sheet);
    const stepDone = $('[data-sheet-step="done"]', sheet);
    const askTitle = $('#sheet-title', sheet);
    const doneTitle = $('[data-sheet-done-title]', sheet);
    const starBtn = $('[data-sheet-star]', sheet);
    const starIcon = $('[data-sheet-star-icon] use', sheet);
    const starLabel = $('[data-sheet-star-label]', sheet);
    const skipBtn = $('[data-sheet-skip]', sheet);
    let starred = false;

    function triggerDownload() {
      if (!LINKS.download) return;
      // Trigger the DMG download in a hidden iframe so the current tab stays on the modal.
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = LINKS.download;
      document.body.appendChild(iframe);
      setTimeout(() => iframe.remove(), 60000);
    }

    function syncStarState() {
      if (!starBtn) return;
      if (starred) {
        if (askTitle) askTitle.textContent = 'Thanks for the star.';
        if (starLabel) starLabel.textContent = 'Download Now';
        if (starIcon) starIcon.setAttribute('href', '#i-download');
        if (skipBtn) skipBtn.hidden = true;
      } else {
        if (askTitle) askTitle.textContent = 'Free forever. A star helps.';
        if (starLabel) starLabel.textContent = 'Star on GitHub';
        if (starIcon) starIcon.setAttribute('href', '#i-star');
        if (skipBtn) skipBtn.hidden = false;
      }
    }

    function showStep(name, headingText) {
      if (stepAsk) stepAsk.hidden = name !== 'ask';
      if (stepDone) stepDone.hidden = name !== 'done';
      if (name === 'ask') syncStarState();
      if (name === 'done' && doneTitle && headingText) doneTitle.textContent = headingText;
      setTimeout(() => (name === 'done' ? doneTitle : askTitle)?.focus(), 60);
    }

    function openSheet() {
      showStep('ask');
      if (sheet.open) return;
      document.documentElement.classList.add('sheet-lock');
      sheet.showModal();
      requestAnimationFrame(() => sheet.classList.add('is-open'));
    }

    function closeSheet() {
      if (!sheet.open) return;
      sheet.classList.remove('is-open');
      document.documentElement.classList.remove('sheet-lock');
      setTimeout(() => { if (sheet.open) sheet.close(); }, 340);
    }

    closeBtns.forEach((b) => b.addEventListener('click', closeSheet));
    sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
    sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });

    starBtn?.addEventListener('click', (e) => {
      if (!starred) {
        // First click: open GitHub in a new tab, switch CTA to "Download Now" and remove the skip button.
        starred = true;
        syncStarState();
        return;
      }
      // Second click ("Download Now"): start the download and show the install steps.
      e.preventDefault();
      showStep('done', 'WhatsUp is downloading.');
      triggerDownload();
    });

    skipBtn?.addEventListener('click', () => {
      showStep('done', 'WhatsUp is downloading.');
      triggerDownload();
    });

    $$('[data-link="download"]').forEach((a) => {
      if (a.hasAttribute('data-direct')) {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          triggerDownload();
        });
        return;
      }
      a.addEventListener('click', (e) => {
        e.preventDefault();
        openSheet();
      });
    });
  }

  // ---------------------------------------------------------------- scroll loop

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      updateNav();
      updateHeroTilt();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateNav();
  updateHeroTilt();
})();
