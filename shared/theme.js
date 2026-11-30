/* 화면 테마 (라이트 · 다크). 모든 페이지의 <head> 에서 가장 먼저 불러요 — 화면을 그리기 전에 정해야 깜빡이지 않아요.
 *  - 고른 적이 없으면 기기 설정(prefers-color-scheme)을 따라요. 기기 설정이 바뀌면 바로 따라가요.
 *  - 고르면 이 브라우저에 기억해요 (devQuest:theme = light | dark). 다른 탭에도 바로 반영돼요.
 *  - <html data-theme="light|dark"> 로 표시하고, 각 화면의 CSS 가 [data-theme="light"] 에서 색 변수만 바꿔요. */
(function () {
  'use strict';
  var KEY = 'devQuest:theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  function mode() {
    try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system'; } catch (e) { return 'system'; }
  }
  function resolve(m) { return m === 'system' ? (mq && mq.matches ? 'light' : 'dark') : m; }
  function apply() {
    var t = resolve(mode()), el = document.documentElement;
    el.setAttribute('data-theme', t);
    el.style.colorScheme = t; // 스크롤바·폼 기본 색
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'light' ? '#f6f8fa' : '#0d1117');
    try { document.dispatchEvent(new CustomEvent('dq:theme', { detail: { theme: t, mode: mode() } })); } catch (e) { /* 무시 */ }
  }
  apply();
  if (mq) {
    var onChange = function () { if (mode() === 'system') apply(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  window.DevQuestTheme = {
    /** 'system' | 'light' | 'dark' — 사용자가 고른 것 */
    mode: mode,
    /** 'light' | 'dark' — 지금 화면에 적용된 것 */
    theme: function () { return resolve(mode()); },
    set: function (m) {
      try { if (m === 'light' || m === 'dark') localStorage.setItem(KEY, m); else localStorage.removeItem(KEY); } catch (e) { /* 무시 */ }
      apply();
    },
    toggle: function () { this.set(resolve(mode()) === 'dark' ? 'light' : 'dark'); },
  };
})();
