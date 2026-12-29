/* 누끼: 사진에서 배경을 가려내는 계산. 사진은 밖으로 나가지 않고 이 기기 안에서만 돈다.
   ort.js: onnxruntime-web 1.17.3 (MIT) · net: silueta, U²-Net 줄인 것 (Apache-2.0) */
/* global ort */
let ses = null;
const get = async (urls, on) => { let err; for (const u of urls) { try { const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u); const rd = r.body.getReader(), a = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; a.push(value); n += value.length; on(n); } const o = new Uint8Array(n); let k = 0; for (const c of a) { o.set(c, k); k += c.length; } if (!/json$/.test(u)) return o; const t = atob(JSON.parse(new TextDecoder().decode(o)).data), b = new Uint8Array(t.length); for (let i = 0; i < b.length; i++) b[i] = t.charCodeAt(i); return b; } catch (e) { err = e; } } throw err; };
const SIZE = 44173029, KEY = 'https://cut.local/silueta-1';
const net = async bases => {
  let box = null; try { box = await caches.open('bungchwegi-cut'); const r = await box.match(KEY); if (r) { const b = new Uint8Array(await r.arrayBuffer()); if (b.length === SIZE) return b; } } catch (e) { box = null; }
  const got = [0, 0, 0, 0, 0], ps = await Promise.all(got.map((_, i) => get(bases.map(f => f.replace('#', i + 1)), n => { got[i] = n; postMessage({ p: got.reduce((a, b) => a + b) / SIZE / (/json$/.test(bases[0]) ? 4 / 3 : 1) }); }))), o = new Uint8Array(SIZE); let k = 0; for (const p of ps) { o.set(p, k); k += p.length; } if (k !== SIZE) throw new Error('size ' + k);
  if (box) box.put(KEY, new Response(o.slice())).catch(() => {}); return o;
};
onmessage = async ({ data: q }) => { try {
  if (!ses) { importScripts(q.here + 'ort.js'); ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = q.here; ort.env.logLevel = 'error'; const b = await net(q.bases); postMessage({ s: 1 }); ses = await ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); }
  postMessage({ s: 1 }); const r = await ses.run({ [ses.inputNames[0]]: new ort.Tensor('float32', q.x, [1, 3, 320, 320]) }), y = r[ses.outputNames[0]].data; postMessage({ y: Float32Array.from(y) });
} catch (e) { postMessage({ e: String(e && e.message || e) }); } };
