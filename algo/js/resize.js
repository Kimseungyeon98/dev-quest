/**
 * 에디터 크기 조절: 문제 | 코드 사이 세로 손잡이(너비), 에디터 | 결과 사이 가로 손잡이(높이).
 * 끌거나 키보드 화살표로 바꾸고, 두 번 누르면 원래대로. 크기는 이 브라우저에 기억해요.
 * 문제 목록(사이드바)도 접었다 펼 수 있어요.
 * 좁은 화면(1100px 이하)에서는 위아래로 쌓이니 높이 손잡이만 쓰고, 목록은 원래의 펼침 상자로 접어요.
 */
(function (root) {
  'use strict';

  const KEY = 'devQuest:algoLayout';
  const NARROW = '(max-width: 1100px)';
  const STEP = 24;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 이번 화면에서는 동작해요 */ }
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function setup(onResize) {
    const main = document.getElementById('main');
    const problem = document.getElementById('problemPane');
    const code = document.getElementById('codePane');
    const editorWrap = document.getElementById('editorWrap');
    const runBar = code && code.querySelector('.run-bar');
    if (!main || !problem || !code || !editorWrap || !runBar) return;

    const narrow = () => root.matchMedia && root.matchMedia(NARROW).matches;
    const layout = load();
    let frame = 0;
    const notify = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; onResize && onResize(); });
    };

    function handle(cls, label) {
      const h = document.createElement('div');
      h.className = 'split-handle ' + cls;
      h.setAttribute('role', 'separator');
      h.setAttribute('tabindex', '0');
      h.setAttribute('aria-label', label);
      h.title = label + ' (끌기 · 화살표 키 · 두 번 누르면 원래대로)';
      return h;
    }

    /* ---------- 너비: 문제 칸의 폭 ---------- */
    const colHandle = handle('split-col', '문제와 코드 너비 조절');
    colHandle.setAttribute('aria-orientation', 'vertical');
    problem.after(colHandle);

    function widthLimits() {
      const total = problem.offsetWidth + code.offsetWidth;
      return [260, Math.max(260, total - 340)];
    }
    function applyWidth(px, persist) {
      if (px == null || narrow()) { problem.style.flex = ''; code.style.flex = ''; }
      else {
        const [lo, hi] = widthLimits();
        px = clamp(Math.round(px), lo, hi);
        problem.style.flex = `0 0 ${px}px`;
        code.style.flex = '1 1 0';
      }
      if (persist) { layout.problemWidth = px == null ? undefined : px; save(layout); }
      notify();
    }

    /* ---------- 높이: 에디터 칸의 높이 ---------- */
    const rowHandle = handle('split-row', '에디터 높이 조절');
    rowHandle.setAttribute('aria-orientation', 'horizontal');
    editorWrap.after(rowHandle);

    function heightLimits() {
      if (narrow()) return [160, Math.max(160, root.innerHeight * 1.5)];
      const others = code.offsetHeight - editorWrap.offsetHeight; // 툴바 · 손잡이 · 실행 줄 · 결과
      const resultNow = document.getElementById('resultPane').offsetHeight;
      const fixed = others - resultNow;
      return [140, Math.max(140, code.offsetHeight - fixed - 80)];
    }
    function applyHeight(px, persist) {
      if (px == null) { editorWrap.style.flex = ''; editorWrap.style.height = ''; }
      else {
        const [lo, hi] = heightLimits();
        px = clamp(Math.round(px), lo, hi);
        if (narrow()) { editorWrap.style.flex = 'none'; editorWrap.style.height = px + 'px'; }
        else { editorWrap.style.height = ''; editorWrap.style.flex = `0 0 ${px}px`; }
      }
      if (persist) { layout.editorHeight = px == null ? undefined : px; save(layout); }
      notify();
    }

    /* ---------- 끌기 (마우스·터치·펜 공통) ---------- */
    function drag(h, startSize, apply, axis) {
      h.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        h.setPointerCapture(e.pointerId);
        const start = axis === 'x' ? e.clientX : e.clientY;
        const base = startSize();
        document.body.classList.add(axis === 'x' ? 'resizing-col' : 'resizing-row');
        h.classList.add('active');
        const move = (ev) => apply(base + ((axis === 'x' ? ev.clientX : ev.clientY) - start), false);
        const up = (ev) => {
          h.removeEventListener('pointermove', move);
          h.removeEventListener('pointerup', up);
          h.removeEventListener('pointercancel', up);
          document.body.classList.remove('resizing-col', 'resizing-row');
          h.classList.remove('active');
          apply(base + ((axis === 'x' ? ev.clientX : ev.clientY) - start), true);
        };
        h.addEventListener('pointermove', move);
        h.addEventListener('pointerup', up);
        h.addEventListener('pointercancel', up);
      });
      h.addEventListener('keydown', (e) => {
        const keys = axis === 'x' ? { ArrowLeft: -1, ArrowRight: 1 } : { ArrowUp: -1, ArrowDown: 1 };
        if (e.key in keys) { e.preventDefault(); apply(startSize() + keys[e.key] * STEP, true); }
        else if (e.key === 'Home' || e.key === 'Escape') { e.preventDefault(); apply(null, true); }
      });
      h.addEventListener('dblclick', () => apply(null, true));
    }
    drag(colHandle, () => problem.offsetWidth, applyWidth, 'x');
    drag(rowHandle, () => editorWrap.offsetHeight, applyHeight, 'y');

    /* ---------- 문제 목록 접기·펴기 (넓은 화면: 왼쪽에 얇은 줄만 남겨요) ---------- */
    const toggle = document.getElementById('sidebarToggle');
    function setCollapsed(on, persist) {
      document.body.classList.toggle('sidebar-collapsed', on);
      if (toggle) {
        toggle.setAttribute('aria-expanded', String(!on));
        toggle.title = on ? '문제 목록 펴기' : '문제 목록 접기';
      }
      if (persist) { layout.sidebarCollapsed = on || undefined; save(layout); }
      applyWidth(layout.problemWidth ?? null, false); // 남은 폭에 맞춰 다시 제한
    }
    if (toggle) toggle.addEventListener('click', () => setCollapsed(!document.body.classList.contains('sidebar-collapsed'), true));
    // 접히는 애니메이션이 끝난 뒤 폭을 다시 재요 (에디터도 다시 그려요)
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.addEventListener('transitionend', (e) => { if (e.target === sidebar && e.propertyName === 'width') applyWidth(layout.problemWidth ?? null, false); });
    setCollapsed(!!layout.sidebarCollapsed, false);

    /* ---------- 저장해 둔 크기 되살리기 · 창 크기가 바뀌면 다시 맞추기 ---------- */
    const restore = () => {
      applyWidth(layout.problemWidth ?? null, false);
      applyHeight(layout.editorHeight ?? null, false);
    };
    restore();
    let t = 0;
    root.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(restore, 80); });
  }

  root.AlgoResize = { setup };
})(window);
