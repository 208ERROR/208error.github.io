// ==UserScript==
// @name         븅췌기
// @description  AI 채팅에서 고른 글을 서식째 담아 븅췌기로 넘긴다
// @version      2.0.1
// @match        https://caveduck.io/*
// @match        https://*.caveduck.io/*
// @match        https://rofan.ai/*
// @match        https://*.rofan.ai/*
// @match        https://elyn.ai/*
// @match        https://*.elyn.ai/*
// @match        https://teapotchat.com/*
// @match        https://*.teapotchat.com/*
// @match        https://lumo.gg/*
// @match        https://*.lumo.gg/*
// @match        https://zeta-ai.io/*
// @match        https://*.zeta-ai.io/*
// @match        https://crack.wrtn.ai/*
// @match        https://*.crack.wrtn.ai/*
// @match        https://univers.chat/*
// @match        https://*.univers.chat/*
// @match        https://fairytale.ai.kr/*
// @match        https://*.fairytale.ai.kr/*
// @match        https://208error.github.io/*
// @updateURL    https://208error.github.io/bungchwegi.user.js
// @downloadURL  https://208error.github.io/bungchwegi.user.js
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// @grant        GM.openInTab
// @inject-into  content
// @run-at       document-end
// ==/UserScript==
(() => {
  'use strict';
  const SITE = 'https://208error.github.io/';
  const box = typeof GM === 'object' && GM && GM.setValue ? GM : null;
  /* 븅췌기 사이트 쪽: 담아 둔 글이 있으면 바로 넣는다 */
  if (location.hostname === '208error.github.io') {
    if (!box) return; const root = document.documentElement; let busy = false;
    const tick = async () => { if (busy || document.hidden || root.getAttribute('data-bcg') !== 'ready') return; busy = true; try { const v = await box.getValue('inbox'); if (v && v.items && v.items.length) { await box.deleteValue('inbox'); root.setAttribute('data-bcg-in', JSON.stringify(v)); document.dispatchEvent(new Event('bcg-in')); if (root.getAttribute('data-bcg-ok') !== String(v.id)) await box.setValue('inbox', v); } } catch (e) { /* 다음에 다시 */ } busy = false; };
    setInterval(tick, 900); document.addEventListener('visibilitychange', tick); tick(); return;
  }
  if (window.top !== window.self || document.getElementById('bungchwegi-sf')) return;
  const hex = c => { const m = String(c).match(/[\d.]+/g); return m ? '#' + m.slice(0, 3).map(n => Math.round(n).toString(16).padStart(2, '0')).join('') : ''; };
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|BUTTON|SVG|TEXTAREA|INPUT|SELECT|TEMPLATE)$/i;
  function read(range) {
    const root = range.commonAncestorContainer, lines = [[]], tally = {}; let last = null, br = false, bottom = null;
    const cur = () => lines[lines.length - 1], enter = b => { if (last && (b !== last || br)) lines.push([]); br = false; last = b; };
    const blockOf = n => { let e = n.parentElement; while (e && e !== root && /^(inline|contents)/.test(getComputedStyle(e).display)) e = e.parentElement; return e || root; };
    const visit = n => {
      if (!range.intersectsNode(n)) return; if (n.nodeName === 'BR') { enter(blockOf(n)); br = true; return; }
      const a = n === range.startContainer ? range.startOffset : 0, z = n === range.endContainer ? range.endOffset : n.length; let s = n.data.slice(a, z); if (!s) return;
      const cs = getComputedStyle(n.parentElement), block = blockOf(n); if (cs.visibility === 'hidden') return;
      if (!/^(pre|break)/.test(cs.whiteSpace)) { s = s.replace(/[ \t\r\n]+/g, ' '); const l = cur(), t = l.length ? l[l.length - 1].t : ''; if (block !== last || br || !t || / $/.test(t)) s = s.replace(/^ /, ''); if (!s) return; } else if (!s.trim() && block !== last) return;
      const r = document.createRange(); r.setStart(n, a); r.setEnd(n, z); const q = [...r.getClientRects()].filter(x => x.width);
      if (q.length) { if (last && bottom !== null && (block !== last || br) && q[0].top - bottom > parseFloat(cs.fontSize) * .75 && cur().length) lines.push([]); bottom = q[q.length - 1].bottom; }
      enter(block); const deco = cs.textDecorationLine || '', run = { c: hex(cs.color) }; if (+cs.fontWeight >= 600) run.b = 1; if (cs.fontStyle !== 'normal') run.i = 1; if (/underline/.test(deco)) run.u = 1; if (/line-through/.test(deco)) run.s = 1; if (n.parentElement.closest('sub,sup,small')) run.sb = 1;
      s.replace(/\u00a0/g, ' ').replace(/[\u200b\ufeff]/g, '').split('\n').forEach((t, k) => { if (k) lines.push([]); if (!t) return; tally[run.c] = (tally[run.c] || 0) + t.length; cur().push({ t, ...run }); });
    };
    if (root.nodeType === 3) visit(root);
    else { const w = document.createTreeWalker(root, 5, { acceptNode(n) { if (n.nodeType === 3) return 1; if (SKIP.test(n.nodeName)) return 2; const c = getComputedStyle(n); if (c.display === 'none' || (c.userSelect || c.webkitUserSelect) === 'none') return 2; return n.nodeName === 'BR' ? 1 : 3; } }); while (w.nextNode()) visit(w.currentNode); }
    // 바탕 글자색(가장 많이 쓰인 색)은 빼고, 따로 칠한 색만 남긴다
    const body = hex(getComputedStyle(document.body).color), main = Object.keys(tally).sort((x, y) => tally[y] - tally[x])[0], gray = c => { const n = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return Math.max(...n) - Math.min(...n) < 26; };
    const sum = Object.values(tally).reduce((x, y) => x + y, 0), talky = main && !gray(main) && Object.keys(tally).some(c => gray(c) && tally[c] > sum * .08); // 대사가 더 많아도 본문색은 지문 쪽
    for (const l of lines) for (const r of l) if (r.c === body || gray(r.c) || (r.c === main && Object.keys(tally).length > 1 && !talky)) delete r.c;
    const empty = l => !l.some(r => r.t.trim()); while (lines.length && empty(lines[0])) lines.shift(); while (lines.length && empty(lines[lines.length - 1])) lines.pop();
    return lines.filter((l, i) => !(empty(l) && i && empty(lines[i - 1])));
  }
  /* 모은 글 → 붙여넣을 HTML과 글자 */
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ {2,}/g, m => ' ' + '\u00a0'.repeat(m.length - 1));
  const tag = r => { let t = esc(r.t); for (const [k, n] of [['b', 'b'], ['i', 'i'], ['u', 'u'], ['s', 's'], ['sb', 'small']]) if (r[k]) t = `<${n}>${t}</${n}>`; return r.c ? `<span style="color:${r.c}">${t}</span>` : t; };
  const all = () => bag.flatMap((ls, i) => i ? [[], ...ls] : ls), toHTML = ls => ls.map(l => `<p>${l.map(tag).join('') || '<br>'}</p>`).join(''), toText = ls => ls.map(l => l.map(r => r.t).join('')).join('\n');
  /* 눌린 순간에 바로 복사한다. 새 방식이 막히면 옛 방식으로 */
  function copyOld(html, text) {
    let ok = false; const f = e => { e.preventDefault(); e.stopImmediatePropagation(); e.clipboardData.setData('text/html', html); e.clipboardData.setData('text/plain', text); ok = true; };
    const t = document.createElement('textarea'); t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px'; document.documentElement.append(t);
    document.addEventListener('copy', f, true); t.focus({ preventScroll: true }); t.setSelectionRange(0, text.length); try { document.execCommand('copy'); } catch (e) { /* 아래에서 알린다 */ } document.removeEventListener('copy', f, true); t.remove(); return ok;
  }
  async function copy() {
    const ls = all(), html = toHTML(ls), text = toText(ls);
    try { await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]); return true; } catch (e) { return copyOld(html, text); }
  }
  const FONT = "-apple-system,'Apple SD Gothic Neo',sans-serif", make = (n, css, t) => { const e = document.createElement(n); e.style.cssText = 'all:initial;box-sizing:border-box;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;font:600 15px/1 ' + FONT + ';color:#fff;cursor:pointer;white-space:nowrap;' + css; if (t) e.textContent = t; return e; }, on = (e, v, d = 'flex') => { const was = e.style.display !== 'none'; e.style.setProperty('display', v ? d : 'none'); if (v && !was) { e.style.opacity = 0; e.style.transform = 'translateY(6px) scale(.96)'; e.getBoundingClientRect(); requestAnimationFrame(() => { e.style.opacity = 1; e.style.transform = 'none'; }); } };
  const host = make('div', 'position:fixed;inset:0;z-index:2147483647;pointer-events:none'); host.id = 'bungchwegi-sf'; const root = host.attachShadow({ mode: 'open' });
  /* 모양: 채팅 바탕이 밝으면 흰 유리, 어두우면 검은 유리 */
  const dark = (() => { for (const e of [document.body, document.documentElement]) { const m = String(getComputedStyle(e).backgroundColor).match(/[\d.]+/g); if (m && (m[3] === undefined || +m[3] > .5)) return m[0] * .3 + m[1] * .59 + m[2] * .11 < 110; } return false; })();
  const C = dark ? { fg: '#f2f4f5', sub: '#a3abaf', bg: 'rgba(38,41,44,.82)', line: 'rgba(255,255,255,.14)', key: '#8cc7de', solid: '#f2f4f5', on: '#1f2224' } : { fg: '#1f2224', sub: '#7d868b', bg: 'rgba(255,255,255,.86)', line: 'rgba(31,34,36,.09)', key: '#2a6b8a', solid: '#1f2224', on: '#ffffff' };
  const BOT = 'calc(env(safe-area-inset-bottom,0px) + 92px)', EASE = 'transition:opacity .16s ease,transform .22s cubic-bezier(.2,.9,.3,1.2);', SH = `background:${C.bg};-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);border:.5px solid ${C.line};box-shadow:0 1px 2px rgba(20,24,28,.08),0 6px 20px rgba(20,24,28,.16);pointer-events:auto;${EASE}`;
  const pic = (d, w, fill) => { const N = 'http://www.w3.org/2000/svg', v = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); v.setAttribute('viewBox', '0 0 24 24'); v.style.cssText = `display:block;flex:none;width:${w}px;height:${w}px`; p.setAttribute('d', d); for (const [k, x] of Object.entries(fill ? { fill: 'currentColor' } : { fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, x); v.append(p); return v; };
  const QUO = 'M10.200 6.200C6.600 7.600 4.500 10.400 4.500 14c0 2.400 1.500 4 3.500 4s3.400-1.500 3.400-3.400-1.300-3.200-3-3.200c-.300 0-.600 0-.800.100.400-1.500 1.600-2.800 3.500-3.700zM19.400 6.200c-3.600 1.400-5.700 4.200-5.700 7.800 0 2.400 1.500 4 3.500 4s3.400-1.500 3.400-3.400-1.300-3.200-3-3.200c-.300 0-.600 0-.800.100.400-1.500 1.600-2.800 3.500-3.700z';
  /* 보이는 크기는 작게, 눌리는 자리는 넉넉하게 */
  const btn = make('button', `position:fixed;left:8px;bottom:${BOT};padding:8px;pointer-events:auto;${EASE}`), face = make('span', `display:flex;align-items:center;gap:5px;height:34px;padding:0 14px 0 11px;border-radius:17px;color:${C.fg};letter-spacing:-.01em;${SH}`), mk = make('span', `display:flex;color:${C.key}`); mk.append(pic(QUO, 15, 1)); face.append(mk, make('span', `color:${C.fg}`, '븅췌')); btn.append(face); btn.setAttribute('aria-label', '븅췌');
  const bar = make('div', `position:fixed;left:16px;bottom:${BOT};max-width:calc(100vw - 32px);height:44px;padding:0 5px 0 14px;border-radius:22px;align-items:center;gap:0;${SH}`), bm = make('span', `display:flex;margin-right:7px;color:${C.key}`), cnt = make('span', `min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:500;font-size:14.5px;line-height:1.3;color:${C.fg}`), clr = make('button', `width:38px;height:42px;display:flex;align-items:center;justify-content:center;color:${C.sub}`), go = make('a', `height:34px;padding:0 15px;border-radius:17px;font-size:14.5px;background:${C.solid};color:${C.on};display:flex;align-items:center;-webkit-touch-callout:none`, '열기');
  bm.append(pic(QUO, 16, 1)); clr.append(pic('M7 7l10 10M17 7L7 17', 17)); clr.setAttribute('aria-label', '담은 글 비우기'); go.setAttribute('aria-label', '븅췌기 열기');
  go.href = SITE; go.target = '_blank'; go.rel = 'noopener'; bar.append(bm, cnt, clr, go); root.append(bar, btn); on(btn, 0); on(bar, 0);
  /* 채팅 사이트가 화면을 새로 그리며 지워도 다시 붙인다 */
  const put = () => { if (!host.isConnected) document.documentElement.append(host); }; put(); setInterval(put, 1500);
  /* 입력 칸 바로 위에 띄운다 */
  const place = () => { let y = 0; for (const e of document.querySelectorAll('textarea,[contenteditable="true"]')) { let q = e, r = e.getBoundingClientRect(); if (r.width < 80 || r.top < innerHeight * .4 || r.top > innerHeight) continue; while (q.parentElement) { const p = q.parentElement.getBoundingClientRect(); if (p.height > 260 || p.width < r.width) break; q = q.parentElement; r = p; } y = innerHeight - r.top; } const b = y > 0 && y < innerHeight * .6 ? y : 0, up = n => b ? b + n + 'px' : BOT; btn.style.setProperty('bottom', up(18)); bar.style.setProperty('bottom', up(17)); };
  /* 처음 성공할 때까지는 켜졌는지 잠깐 알려 준다 */
  const okd = () => { try { return localStorage.getItem('bungchwegi-ok'); } catch (e) { return 1; } };
  if (!okd()) { const hi = make('div', `position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 70px);transform:translateX(-50%);height:36px;padding:0 16px;border-radius:18px;display:flex;align-items:center;font-weight:500;font-size:14px;color:${C.fg};${SH}`, '븅췌기 켜졌어요'); root.append(hi); setTimeout(() => hi.remove(), 4000); }
  let bag = [], keep = null, hold = 0, pend = null, t, opened = false;
  const pick = () => { const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount || !s.toString().trim()) return null; const r = s.getRangeAt(0), n = r.commonAncestorContainer, e = n.nodeType === 1 ? n : n.parentElement; return !e || e.closest('input,textarea,[contenteditable=""],[contenteditable="true"]') ? null : r; };
  /* 사이트가 이미 받아 갔으면 새로 모은다 */
  const sync = async () => { if (!box || !bag.length) return; try { if (!await box.getValue('inbox')) bag = []; } catch (e) { /* 그대로 */ } };
  const show = () => { const r = pick(); if (r) sync(); if (r) keep = r.cloneRange(); else if (Date.now() - hold < 700) return; put(); place(); on(btn, !!r); on(bar, !r && bag.length); };
  document.addEventListener('selectionchange', () => { clearTimeout(t); t = setTimeout(show, 180); });
  /* 버튼을 누르는 순간 고른 게 풀릴 수 있어서, 손이 닿을 때 먼저 읽어 둔다 */
  const grab = () => { hold = Date.now(); const r = pick() || keep; try { pend = r ? read(r) : null; } catch (e) { pend = null; } };
  btn.addEventListener('touchstart', grab, { passive: true }); btn.addEventListener('pointerdown', e => { grab(); if (e.pointerType === 'mouse') e.preventDefault(); }); btn.addEventListener('mousedown', e => e.preventDefault());
  btn.addEventListener('click', async e => {
    e.preventDefault(); if (!pend || !pend.length) grab(); const ls = pend; pend = null; if (!ls || !ls.length) return; if (opened) { bag = []; opened = false; } bag.push(ls); const kept = box ? box.setValue('inbox', { id: Date.now() + '-' + bag.length, items: bag }).then(() => true, () => false) : false, done = copy(); keep = null; on(btn, 0); const saved = await kept, ok = await done || saved; if (ok) getSelection().removeAllRanges();
    cnt.textContent = !ok ? '복사가 안 됐어요. 다시 눌러 주세요' : bag.length > 1 ? `${bag.length}군데 담았어요` : '담았어요'; if (!ok) bag.pop(); hold = 0; put(); place(); on(bar, 1); if (ok) try { localStorage.setItem('bungchwegi-ok', '1'); } catch (e) { /* 저장 못 해도 된다 */ } if (!ok) setTimeout(show, 1800);
  });
  clr.addEventListener('click', () => { bag = []; on(bar, 0); if (box) box.deleteValue('inbox').catch(() => {}); }); go.addEventListener('click', e => { if (box && box.openInTab) { e.preventDefault(); box.openInTab(SITE).catch(() => { location.href = SITE; }); } opened = true; setTimeout(() => { on(bar, 0); }, 400); });
})();
