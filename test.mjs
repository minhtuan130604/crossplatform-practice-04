import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const base = 'http://localhost:3000/';
const wasmBytes = await readFile(new URL('./function.wasm', import.meta.url));
const {instance} = await WebAssembly.instantiate(wasmBytes);
const {square, factorial} = instance.exports;
assert.equal(square(7),49); assert.equal(square(-3),9);
const jsFact = n => {let r=1;while(n>1)r=Math.imul(r,n--);return r;};
for(let n=0;n<=12;n++) assert.equal(factorial(n),jsFact(n));
console.log('PASS 1 — square(7) = 49; factorial(12) = 479001600');
console.log('PASS 2 — factorial JS/Wasm equality for n = 0..12');
const manifest = JSON.parse(await readFile('manifest.json','utf8'));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.start_url,'./index.html');
for (const icon of manifest.icons) {
 const b = await readFile(icon.src); const [w,h]=icon.sizes.split('x').map(Number);
 assert.equal(b.readUInt32BE(16),w); assert.equal(b.readUInt32BE(20),h);
}
console.log('PASS 3 — manifest and PNG dimensions 192x192 / 512x512');
// Model of Cache API and network; not a real browser integration test.
const storage = new Map(); let offline=false, requests=0;
const key = r => new URL(typeof r==='string'?r:r.url,base).href;
const fetchMock = async r => {requests++; if(offline) throw Error('Offline');
 const url=new URL(key(r)); const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
 return new Response(await readFile(file));};
const caches = {
 async open(name) { if(!storage.has(name)) storage.set(name,new Map()); const m=storage.get(name);
  return {async addAll(assets){for(const a of assets)m.set(key(a),await fetchMock(a));}}; },
 async keys(){return [...storage.keys()]}, async delete(name){return storage.delete(name)},
 async match(r){for(const m of storage.values()) if(m.has(key(r)))return m.get(key(r)).clone();}
};
const source = await readFile('service-worker.js','utf8');
function worker(code){const handlers={};vm.runInNewContext(code,{caches,fetch:fetchMock,URL,self:{location:{origin:new URL(base).origin},addEventListener:(name,fn)=>handlers[name]=fn}});return handlers;}
async function life(h,name){let task;h[name]({waitUntil:p=>task=p});await task;}
async function request(h,path){let result;h.fetch({request:{method:'GET',url:key(path)},respondWith:p=>result=p});return await result;}
const old=worker(source.replace('pwa-note-v4','pwa-note-v1')); await life(old,'install');await life(old,'activate');assert.deepEqual(await caches.keys(),['pwa-note-v1']);
const current=worker(source);await life(current,'install');await life(current,'activate');assert.deepEqual(await caches.keys(),['pwa-note-v4']);assert.equal(storage.get('pwa-note-v4').size,8);
console.log('PASS 4 — simulated install/activate: v1 -> v4, old cache removed; 8 assets');
offline=true;const before=requests;const html=await request(current,'index.html');assert.match(await html.text(),/Моя заметка/);const binary=await request(current,'function.wasm');const offlineWasm=await WebAssembly.instantiate(await binary.arrayBuffer());assert.equal(offlineWasm.instance.exports.square(7),49);assert.equal(requests,before);
console.log('PASS 5 — simulated offline cache-first: HTML and Wasm; 7² = 49');
// Measure actual computation on Node.js, not Lighthouse or Chrome.
let a=0,b=0;for(let i=0;i<1000;i++){jsFact(12);factorial(12);}
let t=performance.now();for(let i=0;i<100000;i++)a=(a+jsFact(12))|0;const js=performance.now()-t;
t=performance.now();for(let i=0;i<100000;i++)b=(b+factorial(12))|0;const wasm=performance.now()-t;assert.equal(a,b);
console.log(`PASS 6 — 100000 calls: JS ${js.toFixed(2)} ms; Wasm ${wasm.toFixed(2)} ms; checksums equal`);
console.log('6/6 PASS — Node.js tests; Cache API simulated, browser audit pending.');
