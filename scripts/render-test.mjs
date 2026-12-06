import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('client.js', 'utf8');
const storage = new Map();
const documentStub = {
  activeElement: null,
  head: { appendChild() {} },
  createElement() { return { setAttribute() {}, textContent: '', remove() {} } },
  fonts: { add() {}, delete() {} },
};

class AudioStub {
  constructor() {
    this.preload = '';
    this.volume = 1;
    this.muted = false;
    this.src = '';
    this.currentSrc = '';
    this.duration = 30;
    this.currentTime = 0;
  }
  addEventListener() {}
  load() {}
  play() { return Promise.resolve() }
  pause() {}
  removeAttribute() { this.src = ''; this.currentSrc = '' }
}

let loaded;
const sandbox = {
  window: {
    __ModuleLoader__: { load(definition) { loaded = definition } },
    localStorage: {
      getItem(key) { return storage.has(key) ? storage.get(key) : null },
      setItem(key, value) { storage.set(key, value) },
    },
    open() {},
  },
  document: documentStub,
  Audio: AudioStub,
  styles: { insert() { return () => {} } },
  setTimeout,
  clearTimeout,
  Date,
  Math,
  console,
  URL,
  URLSearchParams,
  Promise,
  AbortController,
  fetch: async () => { throw new Error('offline') },
};
vm.runInNewContext(source, sandbox, { filename: 'client.js' });
if (!loaded) throw new Error('Module loader was not called');

function createElement(type, props, ...children) {
  return { type, props: props || {}, children };
}
const ReactStub = {
  createElement,
  useState(initial) { return [initial, () => {}] },
  useEffect() {},
  useRef(value) { return { current: value } },
  useMemo(fn) { return fn() },
  useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot() },
};
const plugin = loaded.factory((name) => {
  if (name === 'react') return ReactStub;
  throw new Error('Unexpected require: ' + name);
});
const test = plugin.__test;
const t = (key, vars) => {
  let text = test.zh[key] ?? key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, name) => (vars[name] == null ? m : vars[name]));
  return text;
};

const registrations = new Map();
const ctx = {
  effect(callback) { const disposer = callback(); return () => { if (typeof disposer === 'function') disposer() } },
  locale: { register() { return () => {} } },
  slots: {
    inject(key, callback) { registrations.set(key, callback()) },
    register(options, component) { return { options, component } },
  },
};
plugin.apply(ctx);
if (!registrations.has('sidebar.panellist') || !registrations.has('main')) throw new Error('slots not registered');
const panel = registrations.get('sidebar.panellist');
const page = registrations.get('main');
const pageProps = page.options.inject();
const store = pageProps.store;
const controller = pageProps.controller;

function render(node) {
  if (node == null || node === false || node === true) return null;
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(render);
  if (typeof node.type === 'function') {
    return render(node.type({ ...node.props, children: node.children }));
  }
  return { type: node.type, props: node.props, children: node.children.map(render) };
}

const panelTree = render(createElement(panel.component, { size: 18, active: true, store: pageProps.store }));
if (panelTree == null) throw new Error('panel icon rendered null');
controller.setView('stage');
let pageTree = render(createElement(page.component, { ...pageProps, t }));
if (pageTree == null) throw new Error('page rendered null');

for (const view of ['lyrics', 'search', 'favorites', 'style', 'stage']) {
  controller.setView(view);
  const tree = render(createElement(page.component, { ...pageProps, t }));
  if (tree == null) throw new Error('view rendered null: ' + view);
}

store.update({ settings: { ...store.getSnapshot().settings, preset: 'su', bgMode: 'preset', vertical: true } });
pageTree = render(createElement(page.component, { ...pageProps, t }));
if (pageTree == null) throw new Error('vertical/light render failed');
store.update({ settings: { ...store.getSnapshot().settings, vertical: false, preset: 'xuan', bgMode: 'auto', charSync: true, effects: ['fade', 'rise', 'slideLeft', 'drop', 'pop', 'spin', 'ink', 'glow', 'neon', 'sway', 'twinkle', 'shimmer', 'rainbow'] } });
store.update({ lyrics: test.parseLyrics('[00:01.00]第一句歌词\n[00:04.00]第二句歌词\n[00:08.00]第三句歌词'), time: 2, current: { ...store.getSnapshot().current, title: '时间轴测试', source: 'local' } });
controller.setView('stage');
pageTree = render(createElement(page.component, { ...pageProps, t }));
if (pageTree == null) throw new Error('synced character effects render failed');
store.update({ settings: { ...store.getSnapshot().settings, vertical: false, preset: 'xuan', bgMode: 'auto' } });
store.update({ search: { ...store.getSnapshot().search, status: 'ready', results: [{ id: 'apple-test', title: '测试曲', artist: '测试人', album: '测试辑', artwork: '', src: 'https://example.com/a.m4a', source: 'apple', duration: 30, appleUrl: 'https://example.com' }] } });
controller.setView('search');
pageTree = render(createElement(page.component, { ...pageProps, t }));
if (pageTree == null) throw new Error('search results render failed');
store.update({ favorites: [{ id: 'apple-test', title: '测试曲', artist: '测试人', album: '测试辑', artwork: '', src: 'https://example.com/a.m4a', source: 'apple', duration: 30, appleUrl: 'https://example.com' }] });
controller.setView('favorites');
pageTree = render(createElement(page.component, { ...pageProps, t }));
if (pageTree == null) throw new Error('favorites render failed');

console.log(JSON.stringify({ ok: true, views: 5, panel: panelTree.type, page: pageTree.type, filters: test.parseTrackName('A - B.mp3') }, null, 2));
