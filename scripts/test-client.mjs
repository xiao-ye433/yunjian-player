import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('client.js', 'utf8');
let loaded;
const sandbox = {
  window: {
    __ModuleLoader__: {
      load(definition) { loaded = definition; },
    },
  },
  console,
};
vm.runInNewContext(source, sandbox, { filename: 'client.js' });
if (!loaded) throw new Error('Module loader was not called');
const React = {
  createElement() { return null },
  useState() { return [null, () => {}] },
  useEffect() {},
  useRef() { return { current: null } },
  useMemo(fn) { return fn() },
  useSyncExternalStore() { return null },
};
const plugin = loaded.factory((name) => {
  if (name === 'react') return React;
  throw new Error('Unexpected require: ' + name);
});
const test = plugin.__test;

const lrc = test.parseLyrics('[ti:示例]\n[ar:某人]\n[offset:500]\n[00:01.50]第一句\n[00:03.00][00:05.25]重复句\n[00:07.00]最后一句');
if (!lrc.timed || lrc.lines.length !== 4) throw new Error('LRC line count');
if (lrc.meta.title !== '示例' || lrc.meta.artist !== '某人') throw new Error('LRC metadata');
if (Math.abs(lrc.lines[0].time - 1.5) > 0.001) throw new Error('LRC timestamp');
if (Math.abs(lrc.offset - 0.5) > 0.001) throw new Error('LRC offset');
if (test.findActiveLine(lrc.lines, 4) !== 1) throw new Error('active line');
if (test.formatTime(83.9) !== '1:23') throw new Error('format time');
if (test.formatClock(30) !== '0:30') throw new Error('format clock');
if (test.formatLrcTimestamp(83.9) !== '[01:23.90]') throw new Error('format lrc timestamp');
const converted = test.plainToLrc('第一句\n第二句\n第三句', 30);
if (!/^\[00:02\./.test(converted) || converted.split('\n').filter(Boolean).length !== 3) throw new Error('plain to LRC');
if (!test.seedPalette('测试曲|测试人').background.includes('linear-gradient')) throw new Error('seed palette');
const plain = test.parseLyrics('第一句\n\n第二句\n第三句');
if (plain.timed || plain.lines.length !== 3) throw new Error('plain lyrics');
if (test.parseTrackName('某人 - 某歌.mp3').artist !== '某人') throw new Error('track name artist');
if (test.parseTrackName('某人 - 某歌.mp3').title !== '某歌') throw new Error('track name title');
if (test.parseTrackName('只有歌名.flac').title !== '只有歌名') throw new Error('track name only');
if (test.safeHttpUrl('javascript:alert(1)') !== '') throw new Error('url safety');

const zhKeys = new Set(Object.keys(test.zh));
const enKeys = new Set(Object.keys(test.en));
const missingEn = [...zhKeys].filter((key) => !enKeys.has(key));
const missingZh = [...enKeys].filter((key) => !zhKeys.has(key));
if (missingEn.length || missingZh.length) {
  throw new Error('locale key mismatch: en missing ' + missingEn.join(', ') + '; zh missing ' + missingZh.join(', '));
}

const used = new Set();
for (const match of source.matchAll(/\btr\('([a-zA-Z0-9._-]+)'/g)) used.add(match[1]);
for (const match of source.matchAll(/\bnotify\('([a-zA-Z0-9._-]+)'/g)) used.add(match[1]);
for (const match of source.matchAll(/\bnotify\('([a-zA-Z0-9._-]+)',[^)]*'([a-zA-Z0-9._-]+)'/g)) { if (match[2] !== 'error' && match[2] !== 'success' && match[2] !== 'info') used.add(match[2]) }
for (const key of [...used]) if (key.endsWith('.')) used.delete(key);
for (const key of ['player.repeat.all', 'player.repeat.one', 'player.repeat.off', 'style.align.left', 'style.align.center', 'style.align.right']) used.add(key);
for (const font of ['xingkai', 'kai', 'li', 'song', 'fangsong', 'hei', 'custom']) used.add('style.font.' + font);
for (const preset of ['xuan', 'chi', 'qing', 'mo', 'su']) used.add('style.bg.' + preset);
const missingZhUsed = [...used].filter((key) => !zhKeys.has(key));
const missingEnUsed = [...used].filter((key) => !enKeys.has(key));
if (missingZhUsed.length || missingEnUsed.length) {
  throw new Error('used locale keys missing: zh ' + missingZhUsed.join(', ') + '; en ' + missingEnUsed.join(', '));
}

console.log(JSON.stringify({
  ok: true,
  lrcLines: lrc.lines.length,
  plainLines: plain.lines.length,
  localeKeys: zhKeys.size,
  usedKeys: used.size,
}, null, 2));
