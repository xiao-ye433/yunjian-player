import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('client.js', 'utf8');
const storage = new Map();
const objectUrls = new Set();
URL.createObjectURL = () => { const url = 'blob:test-' + Math.random().toString(36).slice(2); objectUrls.add(url); return url };
URL.revokeObjectURL = (url) => { objectUrls.delete(url) };

class AudioStub {
  constructor() {
    this.preload = '';
    this.volume = 1;
    this.muted = false;
    this.src = '';
    this.currentSrc = '';
    this.duration = 30;
    this.currentTime = 0;
    this.listeners = new Map();
  }
  addEventListener(type, fn) {
    const list = this.listeners.get(type) || [];
    list.push(fn);
    this.listeners.set(type, list);
  }
  emit(type) { for (const fn of this.listeners.get(type) || []) fn() }
  load() {}
  play() { this.currentSrc = this.src; this.emit('play'); return Promise.resolve() }
  pause() { this.emit('pause') }
  removeAttribute() { this.src = ''; this.currentSrc = '' }
}

const documentStub = {
  activeElement: null,
  head: { appendChild() {} },
  createElement() { return { setAttribute() {}, textContent: '', remove() {} } },
  fonts: { add() {}, delete() {} },
};
const response = {
  resultCount: 2,
  results: [
    { trackId: 1, trackName: '测试曲', artistName: '测试人', collectionName: '测试辑', previewUrl: 'https://example.com/preview.m4a', artworkUrl100: 'https://example.com/art/100x100bb.jpg', trackTimeMillis: 30000, trackViewUrl: 'https://example.com/song' },
    { trackId: 2, trackName: '另一首', artistName: '另一人', collectionName: '另一辑', previewUrl: 'https://example.com/preview2.m4a', artworkUrl100: '', trackTimeMillis: 24000, trackViewUrl: '' },
  ],
};
const sandbox = {
  window: {
    __ModuleLoader__: { load(definition) { sandbox.loaded = definition } },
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
  fetch: async (url) => {
    if (String(url).includes('lrclib.net/api/get')) return { ok: false, status: 404, json: async () => ({}) }
    if (String(url).includes('lrclib.net/api/search')) return { ok: true, json: async () => [{ id: 99, trackName: '测试曲', artistName: '测试人', albumName: '测试辑', duration: 30, syncedLyrics: '[00:01.00]在线第一句\n[00:03.00]在线第二句', plainLyrics: '在线第一句\n在线第二句' }] }
    return { ok: true, json: async () => response }
  },
};
vm.runInNewContext(source, sandbox, { filename: 'client.js' });
const loaded = sandbox.loaded;

function createElement(type, props, ...children) { return { type, props: props || {}, children } }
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
const page = registrations.get('main');
const props = page.options.inject();
const store = props.store;
const controller = props.controller;

controller.open();
if (!store.getSnapshot().open) throw new Error('open failed');
controller.playSearchResult({
  id: 'test-online',
  title: '测试曲',
  artist: '测试人',
  album: '测试辑',
  artwork: '',
  src: 'https://example.com/test.m4a',
  source: 'apple',
  duration: 30,
  appleUrl: '',
});
if (!store.getSnapshot().playing) throw new Error('play failed');
controller.seek(10);
if (Math.abs(store.getSnapshot().time - 10) > 0.01) throw new Error('seek failed');
controller.cycleRepeat();
if (store.getSnapshot().settings.repeat !== 'one') throw new Error('repeat failed');
controller.applyLyrics('[00:01.00]第一句\n[00:03.00]第二句');
if (!store.getSnapshot().lyrics.timed) throw new Error('lyrics timed failed');
if (store.getSnapshot().draft.indexOf('第一句') < 0) throw new Error('draft sync failed');
controller.setDraft('未应用的草稿');
if (store.getSnapshot().draft !== '未应用的草稿') throw new Error('draft update failed');
controller.applyLyrics('[00:01.00]第一句\n[00:03.00]第二句');
controller.setFocusIndex(1);
if (Math.abs(store.getSnapshot().time - 3) > 0.01) throw new Error('lyric seek failed: ' + store.getSnapshot().time);
controller.setOffset(0.5);
if (Math.abs(store.getSnapshot().offset - 0.5) > 0.01) throw new Error('offset failed');
controller.updateMeta({ title: '改名', artist: '改人' });
if (store.getSnapshot().current.title !== '改名' || store.getSnapshot().queue[0].title !== '改名') throw new Error('meta failed');
controller.toggleMute();
if (!store.getSnapshot().muted) throw new Error('mute failed');
controller.setVolume(0.4);
if (store.getSnapshot().muted || Math.abs(store.getSnapshot().settings.volume - 0.4) > 0.01) throw new Error('volume failed');

await controller.searchTracks('测试')
const search = store.getSnapshot().search
if (search.status !== 'ready' || search.results.length !== 2) throw new Error('search failed: ' + JSON.stringify(search))
if (search.results[0].id !== 'apple-1') throw new Error('search mapping failed')
if (!/300x300bb/.test(search.results[0].artwork)) throw new Error('artwork resize failed')
controller.playSearchResult(search.results[0])
if (store.getSnapshot().current.id !== 'apple-1') throw new Error('search play failed')
await controller.fetchOnlineLyrics(store.getSnapshot().current, { manual: true, force: true })
if (!store.getSnapshot().lyrics.timed || store.getSnapshot().lyrics.lines.length !== 2) throw new Error('online lyrics failed')
if (store.getSnapshot().lyricsCredit !== 'LRCLIB') throw new Error('online credit failed')
controller.setDraft('纯文本第一句\n纯文本第二句\n纯文本第三句')
controller.convertToLrc(120)
if (!store.getSnapshot().lyrics.timed || store.getSnapshot().lyrics.lines.length !== 3) throw new Error('LRC conversion failed')
store.update({ search: { ...store.getSnapshot().search, query: '古风' } })
await controller.fetchOnlineLyrics({ ...store.getSnapshot().current, title: '完全无关的歌' }, { manual: true, force: true })
if (store.getSnapshot().lyricsLookup !== 'missing' || store.getSnapshot().lyricsCredit !== '') throw new Error('mismatched online lyrics were accepted')
controller.toggleFavorite(store.getSnapshot().current)
if (store.getSnapshot().favorites.length !== 1) throw new Error('favorite add failed')
if (!storage.has('yunjian.gufeng.favorites.v1')) throw new Error('favorite persistence failed')
controller.setBgMode('preset')
controller.setPreset('su')
if (store.getSnapshot().settings.bgMode !== 'preset' || store.getSnapshot().settings.preset !== 'su') throw new Error('preset background failed')
controller.setBgMode('auto')
if (store.getSnapshot().settings.bgMode !== 'auto' || store.getSnapshot().autoBg == null) throw new Error('auto background failed')

controller.loadLocalFile({ name: '歌手 - 本地歌.mp3', type: 'audio/mpeg', size: 1234 })
const localState = store.getSnapshot()
if (localState.current.source !== 'local' || localState.current.title !== '本地歌' || localState.current.artist !== '歌手') throw new Error('local load failed')
if (localState.queue.length !== 3) throw new Error('local queue failed: ' + localState.queue.length)
controller.next()
if (store.getSnapshot().currentIndex !== 0) throw new Error('next wrap failed')
controller.prev()
if (store.getSnapshot().currentIndex !== 2) throw new Error('prev wrap failed')
controller.close()
if (store.getSnapshot().open) throw new Error('close failed')
controller.dispose()
if (objectUrls.size !== 0) throw new Error('object URLs not revoked')

console.log(JSON.stringify({ ok: true, queue: store.getSnapshot().queue.length, search: search.results.length, time: store.getSnapshot().time }, null, 2))
