window.__ModuleLoader__.load({
  id: 'dsh-yunjian-player',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'gufeng-player'
    const PANEL_ID = 'yunjian-player'
    const STORAGE_KEY = 'yunjian.gufeng.settings.v1'
    const FAVORITES_KEY = 'yunjian.gufeng.favorites.v1'
    const LIBRARY_DB = 'yunjian-gufeng-library-v1'
    const LIBRARY_STORE = 'tracks'
    const DEFAULT_ART = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#1b1717"/><circle cx="405" cy="175" r="92" fill="#f3e8d0"/><circle cx="440" cy="148" r="92" fill="#1b1717"/><path d="M150 455 L365 300 L395 340 L180 495 Z" fill="#3a2923"/><path d="M180 465 L370 325" stroke="#e8d7b8" stroke-width="5"/><path d="M380 350 Q420 410 395 470" stroke="#c45445" stroke-width="9" fill="none"/><circle cx="395" cy="475" r="14" fill="#c45445"/></svg>')
    const DEFAULT_PREVIEW = ''
    const DEFAULT_APPLE = ''
    const DEFAULT_TRACK = {
      id: 'demo-jingyesi',
      title: '静夜思',
      artist: '李白',
      album: '公版示例',
      artwork: DEFAULT_ART,
      src: DEFAULT_PREVIEW,
      source: 'local',
      duration: 0,
      appleUrl: DEFAULT_APPLE,
    }
    const DEFAULT_LYRICS = '床前明月光\n疑是地上霜\n举头望明月\n低头思故乡'
    const EMPTY_LYRICS = parseLyrics('')

    const PRESETS = {
      xuan: {
        label: 'style.bg.xuan',
        dark: true,
        color: '#f5efe3',
        background: 'linear-gradient(176deg, #3c4347 0%, #35312f 30%, #3a2525 58%, #641d24 82%, #8d2029 100%)',
      },
      chi: {
        label: 'style.bg.chi',
        dark: true,
        color: '#f6ead9',
        background: 'linear-gradient(178deg, #1b1a1c 0%, #2b1719 40%, #4e1118 72%, #841722 100%)',
      },
      qing: {
        label: 'style.bg.qing',
        dark: true,
        color: '#eef1e5',
        background: 'linear-gradient(180deg, #29363b 0%, #21302f 44%, #233c36 74%, #47604f 100%)',
      },
      mo: {
        label: 'style.bg.mo',
        dark: true,
        color: '#efe7d8',
        background: 'linear-gradient(180deg, #0b0b0d 0%, #171311 55%, #2a1b19 100%)',
      },
      su: {
        label: 'style.bg.su',
        dark: false,
        color: '#312822',
        background: 'linear-gradient(177deg, #f2ecdf 0%, #e9dfcd 44%, #dcc9b1 100%)',
      },
    }

    const FONTS = [
      { id: 'xingkai', label: 'style.font.xingkai', stack: '"Yunjian Brush", "STXingkai", "华文行楷", "KaiTi", "STKaiti", "Kaiti SC", cursive' },
      { id: 'kai', label: 'style.font.kai', stack: '"KaiTi", "STKaiti", "Kaiti SC", "华文楷体", serif' },
      { id: 'li', label: 'style.font.li', stack: '"LiSu", "隶书", "STLiti", "华文隶书", serif' },
      { id: 'song', label: 'style.font.song', stack: '"Songti SC", "SimSun", "STSong", serif' },
      { id: 'fangsong', label: 'style.font.fangsong', stack: '"FangSong", "STFangsong", "仿宋", serif' },
      { id: 'hei', label: 'style.font.hei', stack: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif' },
      { id: 'custom', label: 'style.font.custom', stack: '"Yunjian User Font", "KaiTi", "STKaiti", serif' },
    ]

    const EFFECTS = [
      { id: 'fade', label: 'style.effect.fade' },
      { id: 'rise', label: 'style.effect.rise' },
      { id: 'slideLeft', label: 'style.effect.slideLeft' },
      { id: 'slideRight', label: 'style.effect.slideRight' },
      { id: 'drop', label: 'style.effect.drop' },
      { id: 'pop', label: 'style.effect.pop' },
      { id: 'spin', label: 'style.effect.spin' },
      { id: 'ink', label: 'style.effect.ink' },
      { id: 'glow', label: 'style.effect.glow' },
      { id: 'neon', label: 'style.effect.neon' },
      { id: 'sway', label: 'style.effect.sway' },
      { id: 'twinkle', label: 'style.effect.twinkle' },
      { id: 'shimmer', label: 'style.effect.shimmer' },
      { id: 'rainbow', label: 'style.effect.rainbow' },
    ]

    const DEFAULT_SETTINGS = {
      preset: 'xuan',
      bgMode: 'auto',
      bgImage: '',
      bgDim: 0.22,
      fontId: 'xingkai',
      size: 48,
      color: '#f5efe3',
      align: 'center',
      lineGap: 1.5,
      shadow: true,
      vertical: false,
      effects: ['fade'],
      charSync: true,
      effectSpeed: 1,
      effectStagger: 45,
      effectIntensity: 1,
      volume: 0.8,
      repeat: 'all',
      autoOnlineLyrics: true,
    }

    const ALIGNS = ['left', 'center', 'right']
    const COLOR_SWATCHES = ['#f5efe3', '#e7c98f', '#d8a49a', '#9fc4b2', '#312822']

    // ---------------------------------------------------------------------
    // Text and lyric helpers
    // ---------------------------------------------------------------------

    function parseLyrics(raw) {
      const text = String(raw == null ? '' : raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
      const timed = []
      const plain = []
      const meta = { title: '', artist: '', album: '', offset: 0 }
      for (const rawLine of text.split('\n')) {
        const line = rawLine.trim()
        if (line.length === 0) continue
        const tag = line.match(/^\[(ti|ar|al|by|offset):([^\]]*)\]$/i)
        if (tag != null) {
          const key = tag[1].toLowerCase()
          const value = tag[2].trim()
          if (key === 'ti') meta.title = value
          else if (key === 'ar') meta.artist = value
          else if (key === 'al') meta.album = value
          else if (key === 'offset') {
            const parsed = Number(value)
            if (Number.isFinite(parsed)) meta.offset = parsed
          }
          continue
        }
        const stamps = []
        const stampPattern = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g
        let match
        while ((match = stampPattern.exec(line)) != null) {
          const minutes = Number(match[1])
          const seconds = Number(match[2])
          const fraction = match[3] == null ? 0 : Number(match[3].padEnd(3, '0').slice(0, 3)) / 1000
          stamps.push(minutes * 60 + seconds + fraction)
        }
        const body = line.replace(stampPattern, '').trim()
        if (body.length === 0) continue
        if (stamps.length > 0) {
          for (const time of stamps) timed.push({ time, text: body })
        } else {
          plain.push({ time: null, text: body })
        }
      }
      if (timed.length > 0) {
        timed.sort((a, b) => a.time - b.time)
        return { raw: text, timed: true, lines: timed, meta, offset: meta.offset / 1000 }
      }
      return { raw: text, timed: false, lines: plain, meta, offset: meta.offset / 1000 }
    }

    function findActiveLine(lines, seconds) {
      if (lines.length === 0) return -1
      let low = 0
      let high = lines.length - 1
      let found = -1
      while (low <= high) {
        const middle = (low + high) >> 1
        const time = lines[middle].time
        if (time == null || time <= seconds + 0.02) {
          found = middle
          low = middle + 1
        } else {
          high = middle - 1
        }
      }
      return found < 0 ? 0 : found
    }

    function formatTime(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
      const whole = Math.floor(seconds)
      const minutes = Math.floor(whole / 60)
      const rest = whole % 60
      return minutes + ':' + String(rest).padStart(2, '0')
    }

    function formatClock(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
      const whole = Math.floor(seconds)
      return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0')
    }

    function formatLrcTimestamp(seconds) {
      const centis = Math.max(0, Math.round((Number(seconds) || 0) * 100))
      const minutes = Math.floor(centis / 6000)
      const rest = centis % 6000
      return '[' + String(minutes).padStart(2, '0') + ':' + String(Math.floor(rest / 100)).padStart(2, '0') + '.' + String(rest % 100).padStart(2, '0') + ']'
    }

    function plainToLrc(raw, duration) {
      const lines = String(raw == null ? '' : raw).split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0)
      if (lines.length === 0) return ''
      const lead = 2
      const total = Number.isFinite(duration) && duration > 3 ? duration : lines.length * 4 + lead + 1
      const usable = Math.max(1, total - lead - 1)
      const step = usable / lines.length
      return lines.map((line, index) => formatLrcTimestamp(lead + index * step) + line).join('\n') + '\n'
    }

    function hashText(value) {
      let hash = 2166136261
      const text = String(value == null ? '' : value)
      for (let index = 0; index < text.length; index++) {
        hash ^= text.charCodeAt(index)
        hash = Math.imul(hash, 16777619)
      }
      return hash >>> 0
    }

    function seedPalette(seed) {
      const hash = hashText(seed)
      const hue = hash % 360
      const second = (hue + 16 + ((hash >>> 9) % 28)) % 360
      return {
        background: 'linear-gradient(176deg, hsl(' + hue + ' 13% 24%) 0%, hsl(' + hue + ' 16% 14%) 36%, hsl(' + second + ' 30% 18%) 72%, hsl(' + second + ' 45% 29%) 100%)',
        accent: 'hsl(' + ((second + 2) % 360) + ' 56% 58%)',
        source: 'seed',
      }
    }

    function coverPalette(url) {
      return new Promise((resolve, reject) => {
        if (!url || typeof Image === 'undefined' || typeof document === 'undefined') { reject(new Error('no image')); return }
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.referrerPolicy = 'no-referrer'
        image.onload = () => {
          try {
            const canvas = document.createElement('canvas')
            canvas.width = 32
            canvas.height = 32
            const context = canvas.getContext('2d', { willReadFrequently: true })
            if (context == null) throw new Error('no canvas')
            context.drawImage(image, 0, 0, 32, 32)
            const pixels = context.getImageData(0, 0, 32, 32).data
            const bins = new Map()
            for (let index = 0; index < pixels.length; index += 4) {
              const r = pixels[index] / 255
              const g = pixels[index + 1] / 255
              const b = pixels[index + 2] / 255
              const max = Math.max(r, g, b)
              const min = Math.min(r, g, b)
              const lightness = (max + min) / 2
              if (lightness < 0.08 || lightness > 0.9) continue
              const delta = max - min
              const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1))
              let hue = 0
              if (delta !== 0) {
                if (max === r) hue = 60 * (((g - b) / delta) % 6)
                else if (max === g) hue = 60 * ((b - r) / delta + 2)
                else hue = 60 * ((r - g) / delta + 4)
              }
              if (hue < 0) hue += 360
              const key = Math.floor(hue / 30) + '-' + Math.floor(lightness * 5)
              const bin = bins.get(key) || { weight: 0, hue: 0, saturation: 0, lightness: 0, count: 0 }
              const weight = 1 + saturation * 2
              bin.weight += weight
              bin.hue += hue * weight
              bin.saturation += saturation * weight
              bin.lightness += lightness * weight
              bin.count += 1
              bins.set(key, bin)
            }
            let best = null
            for (const bin of bins.values()) {
              if (best == null || bin.weight > best.weight) best = bin
            }
            if (best == null) { reject(new Error('no colour')); return }
            const hue = Math.round(best.hue / best.weight)
            const second = (hue + 18 + (hashText(url) % 22)) % 360
            resolve({
              background: 'linear-gradient(176deg, hsl(' + hue + ' 16% 23%) 0%, hsl(' + hue + ' 20% 13%) 38%, hsl(' + second + ' 32% 17%) 72%, hsl(' + second + ' 48% 28%) 100%)',
              accent: 'hsl(' + ((second + 3) % 360) + ' 58% 58%)',
              source: 'cover',
            })
          } catch (error) {
            reject(error)
          }
        }
        image.onerror = () => reject(new Error('cover load failed'))
        image.src = url
      })
    }

    function readFavorites() {
      const raw = storageGet(FAVORITES_KEY)
      if (raw == null) return []
      try {
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed.filter((track) => track != null && typeof track === 'object' && typeof track.id === 'string' && typeof track.title === 'string')
          .map((track) => ({ ...track, artwork: safeHttpUrl(track.artwork), appleUrl: safeHttpUrl(track.appleUrl), src: safeHttpUrl(track.src) }))
          .slice(0, 120)
      } catch (_) {
        return []
      }
    }

    function makeAssistantPrompt(track, lyrics, duration) {
      return [
        '请帮我把下面这首歌词打成 LRC 时间轴。',
        '',
        '曲名：' + (track != null && track.title ? track.title : '未命名'),
        '歌手：' + (track != null && track.artist ? track.artist : '未知'),
        '时长：' + Math.round(Number(duration) || 0) + ' 秒',
        '',
        '要求：你无法试听这段音频，只能根据歌词文本和时长估算；请在输出开头注明「估算时间轴 / 无法试听音频」。输出可直接粘贴回云笺的 LRC；每行以 [mm:ss.xx] 开头；尽量按歌词句意和常见演唱节奏分配时间。',
        '',
        '歌词：',
        String(lyrics == null ? '' : lyrics),
      ].join('\n')
    }

    function hasAudioExtension(name) {
      return /\.(mp3|m4a|aac|wav|flac|ogg|opus|wma|webm|alac|aiff?)$/i.test(String(name || ''))
    }

    async function readLyricsFile(file) {
      if (file == null) throw new Error('No file')
      const name = file.name || ''
      if (!/\.(lrc|txt|lyric)$/i.test(name) && !/^text\//i.test(file.type || '')) throw new Error('Not lyrics')
      const buffer = await file.arrayBuffer()
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
      } catch (_) {
        try {
          return new TextDecoder('gbk').decode(buffer)
        } catch (_) {
          return new TextDecoder('utf-8').decode(buffer)
        }
      }
    }

    let libraryDbPromise = null

    function openLibraryDb() {
      if (libraryDbPromise != null) return libraryDbPromise
      libraryDbPromise = new Promise((resolve, reject) => {
        if (typeof window === 'undefined' || window.indexedDB == null) { reject(new Error('IndexedDB unavailable')); return }
        const request = window.indexedDB.open(LIBRARY_DB, 1)
        request.onupgradeneeded = () => {
          const db = request.result
          if (!db.objectStoreNames.contains(LIBRARY_STORE)) db.createObjectStore(LIBRARY_STORE, { keyPath: 'id' })
        }
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error || new Error('IndexedDB open failed'))
      }).catch((error) => {
        libraryDbPromise = null
        throw error
      })
      return libraryDbPromise
    }

    function libraryRequest(mode, operation) {
      return openLibraryDb().then((db) => new Promise((resolve, reject) => {
        let request
        try {
          const tx = db.transaction(LIBRARY_STORE, mode)
          const store = tx.objectStore(LIBRARY_STORE)
          request = operation(store)
          tx.oncomplete = () => resolve(request != null ? request.result : undefined)
          tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'))
          tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'))
        } catch (error) {
          reject(error)
        }
      })).finally(() => {
        // Transactions close themselves; database handles are cheap and browser-managed.
      })
    }

    function libraryList() {
      return openLibraryDb().then((db) => new Promise((resolve, reject) => {
        const tx = db.transaction(LIBRARY_STORE, 'readonly')
        const request = tx.objectStore(LIBRARY_STORE).getAll()
        request.onsuccess = () => {
          const rows = Array.isArray(request.result) ? request.result : []
          resolve(rows.map((row) => {
            const { audioBlob, ...meta } = row
            return meta
          }).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)))
        }
        request.onerror = () => reject(request.error || new Error('IndexedDB list failed'))
      }))
    }

    function libraryGet(id) {
      return libraryRequest('readonly', (store) => store.get(id))
    }

    function libraryPut(record) {
      return libraryRequest('readwrite', (store) => store.put(record))
    }

    function libraryDelete(id) {
      return libraryRequest('readwrite', (store) => store.delete(id))
    }

    function fontStack(settings) {
      const found = FONTS.find((item) => item.id === settings.fontId) || FONTS[0]
      return found.stack
    }

    function lineTiming(lines, index, state) {
      const line = lines[index]
      if (line == null || line.time == null) return null
      const next = lines[index + 1]
      const estimate = Math.max(2.2, Math.min(8, Array.from(String(line.text || '')).length * 0.34))
      let end = line.time + estimate
      if (next != null && next.time != null) end = Math.min(end, next.time)
      if (next == null && Number(state.duration) > line.time) end = Math.min(end, Number(state.duration))
      return {
        enabled: state.lyrics.timed && state.settings.charSync !== false,
        start: line.time,
        end: Math.max(line.time + 0.6, end),
        now: state.time + state.offset,
      }
    }

    function renderChars(text, settings, keyPrefix, timing) {

      const effects = Array.isArray(settings.effects) ? settings.effects : []
      if (text == null || text === '') return text
      const synced = timing != null && timing.enabled === true && settings.charSync !== false
      if (effects.length === 0 && !synced) return text
      const speed = Number(settings.effectSpeed) || 1
      const stagger = Number(settings.effectStagger) || 0
      const intensity = Number(settings.effectIntensity) || 1
      const intro = Math.round(640 / speed)
      const has = (id) => effects.indexOf(id) >= 0
      const chars = Array.from(String(text))
      const lineStart = synced ? Number(timing.start) || 0 : 0
      const lineEnd = synced ? Math.max(lineStart + 0.6, Number(timing.end) || lineStart + 4) : 0
      const now = synced ? Number(timing.now) || 0 : 0
      const span = synced ? Math.max(0.08, (lineEnd - lineStart) / Math.max(1, chars.length)) : 0
      const reveal = Math.max(0.1, Math.min(0.3, span * 0.82)) / speed
      const transformed = has('rise') || has('slideLeft') || has('slideRight') || has('drop') || has('pop') || has('spin') || has('ink')
      return chars.map((char, index) => {
        const charStart = lineStart + index * span
        const visible = !synced || now >= charStart
        const progress = synced ? Math.min(1, Math.max(0, (now - charStart) / reveal)) : 1
        const eased = visible ? (transformed || has('fade') ? progress : 1) : 0
        const style = { '--gf-effect-intensity': String(intensity) }
        const animations = []
        if (synced) {
          style.opacity = has('fade') ? String(progress) : visible ? '1' : '0'
          let tx = 0
          let ty = 0
          if (has('rise')) ty += (1 - eased) * 0.38
          if (has('drop')) ty -= (1 - eased) * 0.8
          if (has('slideLeft')) tx -= (1 - eased) * 0.7
          if (has('slideRight')) tx += (1 - eased) * 0.7
          if (has('sway')) ty += Math.sin(now * 2.4 + index * 0.45) * 0.055 * intensity
          if (tx !== 0 || ty !== 0) style.translate = tx.toFixed(3) + 'em ' + ty.toFixed(3) + 'em'
          if (has('pop')) style.scale = String(0.45 + 0.55 * eased)
          if (has('spin')) style.rotate = ((1 - eased) * -120).toFixed(1) + 'deg'
          if (has('ink')) style.filter = 'blur(' + ((1 - eased) * 0.38).toFixed(3) + 'em)'
        } else {
          if (has('fade')) animations.push('gf-effect-fade ' + intro + 'ms cubic-bezier(0.22, 1, 0.36, 1) ' + Math.round(index * stagger) + 'ms both')
          if (has('rise')) animations.push('gf-effect-rise ' + intro + 'ms cubic-bezier(0.22, 1, 0.36, 1) ' + Math.round(index * stagger) + 'ms both')
          if (has('slideLeft')) animations.push('gf-effect-slide-left ' + intro + 'ms cubic-bezier(0.22, 1, 0.36, 1) ' + Math.round(index * stagger) + 'ms both')
          if (has('slideRight')) animations.push('gf-effect-slide-right ' + intro + 'ms cubic-bezier(0.22, 1, 0.36, 1) ' + Math.round(index * stagger) + 'ms both')
          if (has('drop')) animations.push('gf-effect-drop ' + intro + 'ms cubic-bezier(0.22, 1, 0.36, 1) ' + Math.round(index * stagger) + 'ms both')
          if (has('pop')) animations.push('gf-effect-pop ' + intro + 'ms cubic-bezier(0.22, 1, 0.36, 1) ' + Math.round(index * stagger) + 'ms both')
          if (has('spin')) animations.push('gf-effect-spin ' + intro + 'ms cubic-bezier(0.22, 1, 0.36, 1) ' + Math.round(index * stagger) + 'ms both')
          if (has('ink')) animations.push('gf-effect-ink ' + Math.round(intro * 1.45) + 'ms ease-out ' + Math.round(index * stagger * 0.65) + 'ms both')
        }
        if (has('glow')) animations.push('gf-effect-glow ' + Math.round(2800 / speed) + 'ms ease-in-out ' + Math.round(index * 24) + 'ms infinite')
        if (has('neon')) animations.push('gf-effect-neon ' + Math.round(2200 / speed) + 'ms ease-in-out ' + Math.round(index * 40) + 'ms infinite')
        if (!synced && has('sway')) animations.push('gf-effect-sway ' + Math.round(3200 / speed) + 'ms ease-in-out ' + Math.round(index * 55) + 'ms infinite')
        if (has('twinkle')) animations.push('gf-effect-twinkle ' + Math.round(2400 / speed) + 'ms ease-in-out ' + Math.round(index * 90) + 'ms infinite')
        if (has('shimmer')) animations.push('gf-effect-shimmer ' + Math.round(2600 / speed) + 'ms linear ' + Math.round(index * 22) + 'ms infinite')
        if (has('rainbow')) animations.push('gf-effect-rainbow ' + Math.round(4200 / speed) + 'ms linear ' + Math.round(index * 17) + 'ms infinite')
        if (has('shimmer') || has('rainbow')) {
          style.backgroundImage = has('shimmer')
            ? 'linear-gradient(110deg, #d9c7a3 0%, #f8edcf 38%, #fff7dc 50%, #f8edcf 62%, #d9c7a3 100%)'
            : 'linear-gradient(90deg, #e7c98f, #d77a6a, #9fb8a4, #d9b8d4, #e7c98f)'
          style.backgroundSize = '220% 100%'
          style.WebkitBackgroundClip = 'text'
          style.backgroundClip = 'text'
          style.color = 'transparent'
        }
        if (animations.length > 0) style.animation = animations.join(', ')
        return h('span', {
          key: keyPrefix + '-' + index,
          className: 'gf-char',
          'aria-hidden': 'true',
          style,
        }, char === ' ' ? '\u00A0' : char)
      })
    }

    function makeT(t) {
      return (key, vars) => {
        let text = typeof t === 'function' ? t(key, vars) : undefined
        if (text == null || text === key || text === '') text = zh[key] != null ? zh[key] : en[key]
        if (text == null) text = key
        if (vars != null) {
          text = text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] == null ? match : String(vars[name])))
        }
        return text
      }
    }

    function safeHttpUrl(value) {
      if (typeof value !== 'string') return ''
      return /^https?:\/\//i.test(value) ? value : ''
    }

    function baseName(fileName) {
      const withoutPath = String(fileName || '').split(/[\\/]/).pop() || ''
      return withoutPath.replace(/\.[^.]+$/, '').trim()
    }

    function parseTrackName(fileName) {
      const name = baseName(fileName)
      const parts = name.split(/\s+[-–—]\s+/)
      if (parts.length >= 2) {
        return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() }
      }
      return { artist: '本地音源', title: name || '本地音乐' }
    }

    function storageGet(key) {
      try { return window.localStorage.getItem(key) } catch (_) { return null }
    }

    function storageSet(key, value) {
      try { window.localStorage.setItem(key, value); return true } catch (_) { return false }
    }

    function loadSettings() {
      const settings = { ...DEFAULT_SETTINGS }
      const raw = storageGet(STORAGE_KEY)
      if (raw != null) {
        try {
          const saved = JSON.parse(raw)
          if (saved != null && typeof saved === 'object') {
            if (PRESETS[saved.preset] != null) settings.preset = saved.preset
            if (saved.bgMode === 'auto' || saved.bgMode === 'preset' || saved.bgMode === 'image') settings.bgMode = saved.bgMode
            else if (typeof saved.bgImage === 'string' && saved.bgImage.length > 0) settings.bgMode = 'image'
            else settings.bgMode = 'auto'
            if (typeof saved.bgImage === 'string' && /^data:image\//i.test(saved.bgImage)) settings.bgImage = saved.bgImage
            if (Number.isFinite(saved.bgDim)) settings.bgDim = Math.min(0.8, Math.max(0, saved.bgDim))
            if (FONTS.some((font) => font.id === saved.fontId) && saved.fontId !== 'custom') settings.fontId = saved.fontId
            if (Number.isFinite(saved.size)) settings.size = Math.min(76, Math.max(28, saved.size))
            if (typeof saved.color === 'string' && /^#[0-9a-f]{6}$/i.test(saved.color)) settings.color = saved.color
            if (ALIGNS.includes(saved.align)) settings.align = saved.align
            if (Number.isFinite(saved.lineGap)) settings.lineGap = Math.min(2.2, Math.max(1.1, saved.lineGap))
            if (typeof saved.shadow === 'boolean') settings.shadow = saved.shadow
            if (typeof saved.vertical === 'boolean') settings.vertical = saved.vertical
            if (Array.isArray(saved.effects)) settings.effects = saved.effects.filter((id) => EFFECTS.some((effect) => effect.id === id))
            if (typeof saved.charSync === 'boolean') settings.charSync = saved.charSync
            if (Number.isFinite(saved.effectSpeed)) settings.effectSpeed = Math.min(2.4, Math.max(0.4, saved.effectSpeed))
            if (Number.isFinite(saved.effectStagger)) settings.effectStagger = Math.min(140, Math.max(0, saved.effectStagger))
            if (Number.isFinite(saved.effectIntensity)) settings.effectIntensity = Math.min(2, Math.max(0.3, saved.effectIntensity))
            if (typeof saved.autoOnlineLyrics === 'boolean') settings.autoOnlineLyrics = saved.autoOnlineLyrics
            if (Number.isFinite(saved.volume)) settings.volume = Math.min(1, Math.max(0, saved.volume))
            if (saved.repeat === 'all' || saved.repeat === 'one' || saved.repeat === 'off') settings.repeat = saved.repeat
          }
        } catch (_) { /* A stale or hand-edited preference is replaced by the defaults. */ }
      }
      if (settings.bgMode === 'auto' && settings.color === '#312822') settings.color = '#f5efe3'
      if (settings.bgMode === 'image' && settings.color === '#312822') settings.color = '#f5efe3'
      if (settings.bgMode === 'preset' && PRESETS[settings.preset] != null && !PRESETS[settings.preset].dark && settings.color === '#f5efe3') settings.color = '#312822'
      return settings
    }

    function createStore(initial) {
      let snapshot = initial
      const listeners = new Set()
      return {
        getSnapshot() { return snapshot },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        update(patch) {
          const next = typeof patch === 'function' ? patch(snapshot) : patch
          if (next == null) return
          snapshot = { ...snapshot, ...next }
          for (const listener of [...listeners]) listener()
        },
      }
    }

    function usePlayer(store) {
      if (typeof React.useSyncExternalStore === 'function') {
        return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
      }
      const [snapshot, setSnapshot] = React.useState(store.getSnapshot)
      React.useEffect(() => store.subscribe(() => setSnapshot(store.getSnapshot())), [store])
      return snapshot
    }

    // ---------------------------------------------------------------------
    // Locale dictionaries
    // ---------------------------------------------------------------------

    const zh = {
      'action.open': '打开云笺古风歌词播放器',
      'action.label': '云笺',
      'brand.name': '云笺',
      'brand.sub': '古风歌词播放器',
      'brand.seal': '笺',
      'track.untitled': '未命名',
      'nav.stage': '曲',
      'nav.lyrics': '词',
      'nav.search': '搜',
      'nav.favorites': '藏',
      'nav.style': '设',
      'close': '收起播放器',
      'stage.preview': '30 秒试听',
      'stage.demoBadge': '公版示例',
      'stage.previewSyncBadge': '试听片段 · 时间轴可能偏移',
      'stage.estimatedHint': '均分估算 · 偏移 {offset} 秒，可继续微调',
      'stage.source.local': '本地音源',
      'stage.source.online': '在线试听',
      'stage.plainHint': '纯文本歌词 · 不会自动滚动；贴 LRC 可逐句同步',
      'stage.lrcHint': 'LRC 同步 · 偏移 {offset} 秒',
      'stage.empty': '把心事写进词里',
      'stage.emptyHint': '粘贴一段歌词，或上传 .lrc；再挑一种喜欢的字体。',
      'stage.write': '写词',
      'stage.upload': '上传我的音乐',
      'stage.import': '音乐 + LRC',
      'stage.lyrics': '打开词笺',
      'stage.nextLine': '下一句',
      'stage.prevLine': '上一句',
      'stage.volume': '音量',
      'stage.demoNote': '公版诗 · 可自由替换',
      'player.play': '播放',
      'player.pause': '暂停',
      'player.prev': '上一首',
      'player.next': '下一首',
      'player.mute': '静音',
      'player.unmute': '取消静音',
      'player.volume': '音量',
      'player.upload': '上传本地音乐',
      'player.search': '在线搜歌',
      'player.progress': '播放进度',
      'player.repeat.all': '列表循环',
      'player.repeat.one': '单曲循环',
      'player.repeat.off': '顺序播放',
      'player.buffering': '正在缓冲',
      'lyrics.title': '词笺',
      'lyrics.subtitle': '支持 LRC 时间标签，也接受纯文本。纯文本可以点句子逐句看。',
      'lyrics.placeholder': '把歌词贴在这里…\n\n[00:12.00] 床前明月光\n[00:20.00] 疑是地上霜',
      'lyrics.apply': '应用歌词',
      'lyrics.upload': '上传 LRC / TXT',
      'lyrics.clear': '清空',
      'lyrics.offset': '时间偏移',
      'lyrics.offsetHint': '正数让歌词提前显示，单位秒',
      'sync.open': '打轴',
      'sync.title': '歌词打轴',
      'sync.subtitle': '播放音频，按空格给当前句打时间戳',
      'sync.close': '关闭打轴',
      'sync.play': '播放',
      'sync.pause': '暂停',
      'sync.waveAria': '音频波形，点击可跳转',
      'sync.waveLoading': '正在解析波形…',
      'sync.waveUnavailable': '波形不可用，仍可打轴',
      'sync.waveReady': '点击波形跳转',
      'sync.needAudio': '先上传音乐才能打轴',
      'sync.empty': '先在「词」里粘贴歌词',
      'sync.undo': '撤销',
      'sync.tap': '打点',
      'sync.save': '保存 LRC',
      'sync.hint': '空格打点 · Shift+空格撤销 · ←/→ 微调 0.1s',
      'lyrics.timed': 'LRC 同步',
      'lyrics.estimated': 'LRC · 均分估算',
      'lyrics.plain': '纯文本',
      'lyrics.fetching': '在线取词…',
      'lyrics.fetchOnline': '获取在线 LRC',
      'lyrics.convert': '按句转 LRC',
      'lyrics.askAssistant': '交给助手',
      'lyrics.duration': '时长',
      'lyrics.lookupIdle': '在线歌词待检索',
      'lyrics.onlineMissingShort': '在线无词',
      'lyrics.onlineMissing': '没有找到匹配的在线歌词，可以粘贴、按句转 LRC，或复制请求给助手。',
      'lyrics.onlineErrorShort': '在线歌词不可达',
      'lyrics.onlineError': '在线歌词服务暂时不可达，请稍后重试。',
      'lyrics.credit': '歌词来源：{source}',
      'lyrics.onlineFound': '已自动载入《{title}》的 LRC',
      'lyrics.confirmOverwrite': '这会覆盖你当前编辑或应用的歌词，继续获取在线 LRC？',
      'lyrics.onlinePlain': '找到《{title}》的纯文本歌词，可按句转 LRC',
      'lyrics.needText': '先粘贴一段歌词',
      'lyrics.alreadyTimed': '这段歌词已经带时间轴了',
      'lyrics.converted': '已按 {duration} 均分生成 LRC，可再用偏移微调',
      'lyrics.promptCopied': '打轴请求已复制，粘贴到对话里发给云笺助手',
      'lyrics.promptCopyFailed': '复制失败，请手动选中歌词复制',
      'lyrics.toolsHint': '在线歌词来自 LRCLIB；按句转 LRC 会用当前时长均分，适合先得到可滚动的时间轴。',
      'lyrics.assistantHint': '助手看不到你的本地音频，只能按歌词与时长估算；更准的轴可以用 LRC 编辑器或手动偏移。',
      'lyrics.autoOnline': '换歌时自动获取在线 LRC',
      'lyrics.empty': '还没有歌词',
      'lyrics.trackInfo': '曲目信息',
      'lyrics.titleField': '曲名',
      'lyrics.artistField': '歌手',
      'lyrics.albumField': '专辑',
      'lyrics.metaSaved': '曲目信息已更新',
      'search.title': '在线寻音',
      'search.subtitle': '检索 Apple Music 公开曲库，播放官方 30 秒试听；选中后会自动匹配 LRCLIB 歌词。',
      'search.intro': '搜一首曲子，听一阕旧梦。',
      'search.introHint': '可搜「古风」「牵丝戏」「银临」，也可以直接输入歌名。',
      'search.placeholder': '搜歌名、歌手或专辑',
      'search.button': '寻音',
      'search.searching': '正在寻音…',
      'search.empty': '没有找到可试听的曲目',
      'search.error': '在线检索失败，请检查网络后重试',
      'search.retry': '重试',
      'search.try': '试试',
      'search.preview': '试听',
      'search.current': '正在播放',
      'search.apple': 'Apple Music',
      'search.external': '找不到全曲？去正版平台',
      'search.netease': '网易云音乐',
      'search.qq': 'QQ 音乐',
      'search.disclaimer': '在线试听由 Apple 提供；完整播放需在对应平台获得授权。',
      'search.regionNote': '目录来自 Apple Music 美区；中文歌手有时显示英文名。',
      'search.needQuery': '先写一个歌名或歌手',
      'favorite.add': '收藏',
      'favorite.remove': '已收藏',
      'favorites.title': '收藏夹',
      'favorites.subtitle': '放在这里的歌，下一阕还能再听。',
      'favorites.empty': '收藏夹还是空的，去「搜」里遇见一首吧。',
      'favorites.needUpload': '本地文件需要重新上传',
      'favorites.localBadge': '需重传',
      'library.title': '本地曲库',
      'library.empty': '上传过的音乐和 LRC 会保存在本机，下次直接在这里播放。',
      'library.loading': '正在读取本地曲库…',
      'library.withLrc': '含 LRC',
      'library.noLrc': '无 LRC',
      'library.saved': '已存本地',
      'library.remove': '删除本地保存',
      'style.title': '笺色',
      'style.subtitle': '背景、字体与排版都只保存在这台设备。',
      'style.background': '背景',
      'style.bgAuto': '跟随歌曲',
      'style.bgFixed': '固定色',
      'style.bgImage': '图片',
      'style.autoTitle': '从歌曲生成',
      'style.autoHint': '优先取封面主色；取不到时按曲名、歌手与歌词生成。',
      'style.fromCover': '当前来源：封面主色',
      'style.fromSeed': '当前来源：曲名 / 歌词',
      'style.autoRefresh': '重新取色',
      'style.bg.xuan': '玄夜',
      'style.bg.chi': '赤壁',
      'style.bg.qing': '青岚',
      'style.bg.mo': '墨池',
      'style.bg.su': '素笺',
      'style.uploadBg': '上传背景图',
      'style.removeBg': '移除背景图',
      'style.dim': '背景遮罩',
      'style.font': '歌词字体',
      'style.font.xingkai': '行楷',
      'style.font.kai': '楷体',
      'style.font.li': '隶书',
      'style.font.song': '宋体',
      'style.font.fangsong': '仿宋',
      'style.font.hei': '黑体',
      'style.font.custom': '自定义字体',
      'style.uploadFont': '上传字体文件',
      'style.fontHint': '支持 TTF / OTF / WOFF；只在本会话生效',
      'style.size': '字号',
      'style.color': '字色',
      'style.effects': '文字特效',
      'style.effectsHint': '逐字特效可叠加，只作用于当前高亮歌词；预览会即时变化。',
      'style.effect.fade': '逐字渐显',
      'style.effect.rise': '逐字上浮',
      'style.effect.slideLeft': '自左飘入',
      'style.effect.slideRight': '自右飘入',
      'style.effect.drop': '自上下落',
      'style.effect.pop': '弹出',
      'style.effect.spin': '旋入',
      'style.effect.ink': '墨迹晕开',
      'style.effect.glow': '呼吸光晕',
      'style.effect.neon': '霓虹闪烁',
      'style.effect.sway': '逐字轻摆',
      'style.effect.twinkle': '星点闪烁',
      'style.effect.shimmer': '金光扫过',
      'style.effect.rainbow': '流彩渐变',
      'style.charSync': '逐字跟随演唱',
      'style.charSyncHint': '有 LRC 时，每个字按该行演唱时间估算逐个出现；纯文本没有时间轴，只能用普通逐字动画。',
      'style.effectSpeed': '特效速度',
      'style.effectStagger': '逐字间隔',
      'style.effectIntensity': '特效强度',
      'style.align': '对齐',
      'style.align.left': '左',
      'style.align.center': '中',
      'style.align.right': '右',
      'style.vertical': '竖排',
      'style.shadow': '墨影',
      'style.lineGap': '行距',
      'style.reset': '恢复默认',
      'style.preview': '床前明月光，疑是地上霜',
      'toast.localLoaded': '已载入《{title}》，可在「词」里替换歌词',
      'toast.onlineLoaded': '正在试听《{title}》',
      'toast.playError': '这个音源暂时放不了，试试本地文件或换一首',
      'toast.needAudio': '先上传一首本地音乐，或在线搜一首',
      'toast.notAudio': '请选择音频文件',
      'toast.lyricsApplied': '歌词已更新',
      'toast.lyricsCleared': '歌词已清空',
      'toast.lyricsFile': '已读取歌词文件',
      'toast.lyricsFileError': '无法读取这个歌词文件',
      'toast.bgLoaded': '背景已更新',
      'toast.bgError': '无法读取这张图片',
      'toast.fontLoaded': '字体已载入，本次会话有效',
      'toast.fontError': '这个字体文件无法载入',
      'toast.metaSaved': '曲目信息已更新',
      'toast.resetDone': '已恢复默认样式',
      'toast.favoriteAdded': '已收藏《{title}》',
      'toast.favoriteRemoved': '已取消收藏《{title}》',
      'toast.favoriteNeedFile': '《{title}》是本地文件，重新上传后才能播放',
      'toast.librarySaved': '《{title}》已存入本地曲库',
      'toast.libraryLoaded': '已从本地曲库载入《{title}》',
      'toast.libraryLoadError': '本地曲库读取失败，可能需要重新上传',
      'toast.libraryRemoved': '已删除本地保存',
      'toast.librarySaveError': '本地保存失败，可能是浏览器存储空间不足',
      'toast.storageFull': '浏览器存储已满，背景图未能保留',
      'toast.fontTooLarge': '字体文件太大了',
      'toast.imageTooLarge': '图片太大了，换一张小一点的',
      'toast.seek': '已定位到 {time}',
    }

    const en = {
      'action.open': 'Open Yunjian guofeng lyric player',
      'action.label': 'Yunjian',
      'brand.name': 'Yunjian',
      'brand.sub': 'Guofeng lyric player',
      'brand.seal': '笺',
      'track.untitled': 'Untitled',
      'nav.stage': 'Song',
      'nav.lyrics': 'Lyrics',
      'nav.search': 'Search',
      'nav.favorites': 'Saved',
      'nav.style': 'Style',
      'close': 'Close player',
      'stage.preview': '30-second preview',
      'stage.demoBadge': 'Public-domain sample',
      'stage.previewSyncBadge': 'Preview clip · timeline may differ',
      'stage.estimatedHint': 'Even-spaced estimate · {offset}s offset; fine-tune as needed',
      'stage.source.local': 'Local file',
      'stage.source.online': 'Online preview',
      'stage.plainHint': 'Plain lyrics · no auto-scroll; paste LRC to sync',
      'stage.lrcHint': 'LRC synced · {offset}s offset',
      'stage.empty': 'Write the words here',
      'stage.emptyHint': 'Paste lyrics or upload an LRC file, then choose a typeface you love.',
      'stage.write': 'Write lyrics',
      'stage.upload': 'Upload my music',
      'stage.import': 'Music + LRC',
      'stage.lyrics': 'Open lyrics',
      'stage.nextLine': 'Next line',
      'stage.prevLine': 'Previous line',
      'stage.volume': 'Volume',
      'stage.demoNote': 'Public-domain poem · replace freely',
      'player.play': 'Play',
      'player.pause': 'Pause',
      'player.prev': 'Previous track',
      'player.next': 'Next track',
      'player.mute': 'Mute',
      'player.unmute': 'Unmute',
      'player.volume': 'Volume',
      'player.upload': 'Upload local audio',
      'player.search': 'Search online',
      'player.progress': 'Playback progress',
      'player.repeat.all': 'Repeat queue',
      'player.repeat.one': 'Repeat one',
      'player.repeat.off': 'Play in order',
      'player.buffering': 'Buffering',
      'lyrics.title': 'Lyric sheet',
      'lyrics.subtitle': 'LRC timestamps sync automatically; plain text can be read line by line.',
      'lyrics.placeholder': 'Paste lyrics here…\n\n[00:12.00] Borrow a thousand hammer blows\n[00:20.00] Let these suns and moons change the sky with me',
      'lyrics.apply': 'Apply lyrics',
      'lyrics.upload': 'Upload LRC / TXT',
      'lyrics.clear': 'Clear',
      'lyrics.offset': 'Time offset',
      'lyrics.offsetHint': 'Positive values show lyrics earlier, in seconds',
      'sync.open': 'Tap sync',
      'sync.title': 'Lyric tap sync',
      'sync.subtitle': 'Play the audio and press Space to stamp the selected line',
      'sync.close': 'Close tap sync',
      'sync.play': 'Play',
      'sync.pause': 'Pause',
      'sync.waveAria': 'Audio waveform; click to seek',
      'sync.waveLoading': 'Decoding waveform…',
      'sync.waveUnavailable': 'Waveform unavailable; tap sync still works',
      'sync.waveReady': 'Click the waveform to seek',
      'sync.needAudio': 'Import audio first',
      'sync.empty': 'Paste lyrics in the Lyrics view first',
      'sync.undo': 'Undo',
      'sync.tap': 'Tap',
      'sync.save': 'Save LRC',
      'sync.hint': 'Space to tap · Shift+Space to undo · ←/→ to nudge 0.1s',
      'lyrics.timed': 'LRC synced',
      'lyrics.estimated': 'LRC · even-spaced estimate',
      'lyrics.plain': 'Plain text',
      'lyrics.fetching': 'Fetching lyrics…',
      'lyrics.fetchOnline': 'Fetch online LRC',
      'lyrics.convert': 'Convert to LRC',
      'lyrics.askAssistant': 'Ask assistant',
      'lyrics.duration': 'Duration',
      'lyrics.lookupIdle': 'Online lyrics not fetched',
      'lyrics.onlineMissingShort': 'No online match',
      'lyrics.onlineMissing': 'No matching online lyrics. Paste your own, convert plain text to LRC, or copy a request for the assistant.',
      'lyrics.onlineErrorShort': 'Lyrics service unavailable',
      'lyrics.onlineError': 'The online lyrics service is unavailable. Try again later.',
      'lyrics.credit': 'Lyrics: {source}',
      'lyrics.onlineFound': 'Loaded the online LRC for “{title}”',
      'lyrics.confirmOverwrite': 'This will replace your current lyrics. Fetch the online LRC anyway?',
      'lyrics.onlinePlain': 'Found plain lyrics for “{title}”; convert them to LRC',
      'lyrics.needText': 'Paste some lyrics first',
      'lyrics.alreadyTimed': 'These lyrics already have timestamps',
      'lyrics.converted': 'LRC generated by even spacing across {duration}; fine-tune with the offset',
      'lyrics.promptCopied': 'Timing request copied; paste it into the chat for the assistant',
      'lyrics.promptCopyFailed': 'Copy failed; select and copy the lyrics manually',
      'lyrics.toolsHint': 'Online lyrics come from LRCLIB. “Convert to LRC” spaces lines evenly using the current duration, giving you a scrollable timeline to refine.',
      'lyrics.assistantHint': 'The assistant cannot hear your local audio; it can only estimate from the lyrics and duration. Use an LRC editor or offset for a more precise timeline.',
      'lyrics.autoOnline': 'Fetch online LRC when tracks change',
      'lyrics.empty': 'No lyrics yet',
      'lyrics.trackInfo': 'Track details',
      'lyrics.titleField': 'Title',
      'lyrics.artistField': 'Artist',
      'lyrics.albumField': 'Album',
      'lyrics.metaSaved': 'Track details updated',
      'search.title': 'Search online',
      'search.subtitle': 'Search Apple Music’s public catalog, play official 30-second previews, and match lyrics from LRCLIB automatically.',
      'search.intro': 'Search a song. Listen to an old dream.',
      'search.introHint': 'Try a title, an artist, or an album.',
      'search.placeholder': 'Title, artist, or album',
      'search.button': 'Search',
      'search.searching': 'Searching…',
      'search.empty': 'No previewable tracks found',
      'search.error': 'Online search failed. Check the network and retry.',
      'search.retry': 'Retry',
      'search.try': 'Try',
      'search.preview': 'Play',
      'search.current': 'Playing',
      'search.apple': 'Apple Music',
      'search.external': 'Need the full song? Open a licensed platform',
      'search.netease': 'NetEase Cloud Music',
      'search.qq': 'QQ Music',
      'search.disclaimer': 'Previews are provided by Apple. Full playback requires authorization on the corresponding platform.',
      'search.regionNote': 'Results come from the US Apple Music store; Chinese artists may appear under English names.',
      'search.needQuery': 'Enter a title or artist first',
      'favorite.add': 'Favorite',
      'favorite.remove': 'Favorited',
      'favorites.title': 'Favorites',
      'favorites.subtitle': 'Keep a song here for the next listen.',
      'favorites.empty': 'No favorites yet. Find one under Search.',
      'favorites.needUpload': 'Upload this local file again',
      'favorites.localBadge': 'Re-upload',
      'library.title': 'Local library',
      'library.empty': 'Uploaded music and LRC files stay on this device and appear here next time.',
      'library.loading': 'Reading the local library…',
      'library.withLrc': 'Has LRC',
      'library.noLrc': 'No LRC',
      'library.saved': 'Saved locally',
      'library.remove': 'Remove local copy',
      'style.title': 'Paper and ink',
      'style.subtitle': 'Background, type, and layout stay on this device.',
      'style.background': 'Background',
      'style.bgAuto': 'Follow song',
      'style.bgFixed': 'Fixed color',
      'style.bgImage': 'Image',
      'style.autoTitle': 'Generated from the song',
      'style.autoHint': 'Uses the cover’s dominant color, or the title, artist, and lyrics when the cover is unavailable.',
      'style.fromCover': 'Current source: cover color',
      'style.fromSeed': 'Current source: title / lyrics',
      'style.autoRefresh': 'Recolour',
      'style.bg.xuan': 'Night ink',
      'style.bg.chi': 'Red cliff',
      'style.bg.qing': 'Blue mist',
      'style.bg.mo': 'Ink pool',
      'style.bg.su': 'Rice paper',
      'style.uploadBg': 'Upload background',
      'style.removeBg': 'Remove background',
      'style.dim': 'Background veil',
      'style.font': 'Lyric typeface',
      'style.font.xingkai': 'Running script',
      'style.font.kai': 'Regular script',
      'style.font.li': 'Clerical script',
      'style.font.song': 'Song serif',
      'style.font.fangsong': 'FangSong',
      'style.font.hei': 'Sans',
      'style.font.custom': 'Custom font',
      'style.uploadFont': 'Upload font file',
      'style.fontHint': 'TTF / OTF / WOFF, this session only',
      'style.size': 'Size',
      'style.color': 'Ink color',
      'style.effects': 'Text effects',
      'style.effectsHint': 'Per-character effects can stack and apply to the highlighted line; the preview updates live.',
      'style.effect.fade': 'Fade in',
      'style.effect.rise': 'Rise in',
      'style.effect.slideLeft': 'Drift from left',
      'style.effect.slideRight': 'Drift from right',
      'style.effect.drop': 'Fall from above',
      'style.effect.pop': 'Pop',
      'style.effect.spin': 'Spin in',
      'style.effect.ink': 'Ink bloom',
      'style.effect.glow': 'Breathing glow',
      'style.effect.neon': 'Neon flicker',
      'style.effect.sway': 'Gentle sway',
      'style.effect.twinkle': 'Twinkle',
      'style.effect.shimmer': 'Gold sweep',
      'style.effect.rainbow': 'Colour flow',
      'style.charSync': 'Follow the vocal',
      'style.charSyncHint': 'With LRC, each character appears on an estimated position within its line; plain text has no timeline and falls back to ordinary per-character animation.',
      'style.effectSpeed': 'Effect speed',
      'style.effectStagger': 'Character delay',
      'style.effectIntensity': 'Effect intensity',
      'style.align': 'Alignment',
      'style.align.left': 'Left',
      'style.align.center': 'Center',
      'style.align.right': 'Right',
      'style.vertical': 'Vertical',
      'style.shadow': 'Ink shadow',
      'style.lineGap': 'Line height',
      'style.reset': 'Reset style',
      'style.preview': 'A song of mountains and seas',
      'toast.localLoaded': 'Loaded “{title}”. Replace the lyrics under Lyrics.',
      'toast.onlineLoaded': 'Previewing “{title}”',
      'toast.playError': 'This source cannot play right now. Try a local file or another track.',
      'toast.needAudio': 'Upload local audio or find a track online first',
      'toast.notAudio': 'Choose an audio file',
      'toast.lyricsApplied': 'Lyrics updated',
      'toast.lyricsCleared': 'Lyrics cleared',
      'toast.lyricsFile': 'Lyrics file loaded',
      'toast.lyricsFileError': 'Could not read that lyrics file',
      'toast.bgLoaded': 'Background updated',
      'toast.bgError': 'Could not read that image',
      'toast.fontLoaded': 'Font loaded for this session',
      'toast.fontError': 'Could not load that font file',
      'toast.metaSaved': 'Track details updated',
      'toast.resetDone': 'Default style restored',
      'toast.favoriteAdded': 'Favorited “{title}”',
      'toast.favoriteRemoved': 'Removed “{title}” from favorites',
      'toast.favoriteNeedFile': '“{title}” is a local file; upload it again to play',
      'toast.librarySaved': '“{title}” was saved to the local library',
      'toast.libraryLoaded': 'Loaded “{title}” from the local library',
      'toast.libraryLoadError': 'Could not read the local library; try uploading again',
      'toast.libraryRemoved': 'Local copy removed',
      'toast.librarySaveError': 'Could not save locally; browser storage may be full',
      'toast.storageFull': 'Browser storage is full; the background was not kept',
      'toast.fontTooLarge': 'That font file is too large',
      'toast.imageTooLarge': 'That image is too large; try a smaller one',
      'toast.seek': 'Jumped to {time}',
    }

    // The dictionary used by makeT; both are populated before any component runs.

    // ---------------------------------------------------------------------
    // Icons
    // ---------------------------------------------------------------------

    function Svg({ size = 18, viewBox = '0 0 24 24', children, extra }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: false,
        ...(extra || {}),
      }, children)
    }

    function IconPlay({ size = 20 }) {
      return h(Svg, { size }, h('path', { d: 'M8 5.5v13l10-6.5z', fill: 'currentColor', stroke: 'none' }))
    }
    function IconPause({ size = 20 }) {
      return h(Svg, { size }, h('rect', { x: 7, y: 5, width: 3.5, height: 14, rx: 1, fill: 'currentColor', stroke: 'none' }), h('rect', { x: 13.5, y: 5, width: 3.5, height: 14, rx: 1, fill: 'currentColor', stroke: 'none' }))
    }
    function IconPrev({ size = 17 }) {
      return h(Svg, { size }, h('path', { d: 'M6 5v14' }), h('path', { d: 'M18 6.5l-8 5.5 8 5.5z', fill: 'currentColor' }))
    }
    function IconNext({ size = 17 }) {
      return h(Svg, { size }, h('path', { d: 'M18 5v14' }), h('path', { d: 'M6 6.5l8 5.5-8 5.5z', fill: 'currentColor' }))
    }
    function IconUpload({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M12 16V4' }), h('path', { d: 'M7.5 8.5L12 4l4.5 4.5' }), h('path', { d: 'M4 15.5v2.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5' }))
    }
    function IconSearch({ size = 16 }) {
      return h(Svg, { size }, h('circle', { cx: 11, cy: 11, r: 6.2 }), h('path', { d: 'M16 16l4.2 4.2' }))
    }
    function IconClose({ size = 17 }) {
      return h(Svg, { size }, h('path', { d: 'M6 6l12 12M18 6L6 18' }))
    }
    function IconBook({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M4.5 5.5c3-1.2 5.2-.7 7.5 1 2.3-1.7 4.5-2.2 7.5-1v13c-3-1.2-5.2-.7-7.5 1-2.3-1.7-4.5-2.2-7.5-1z' }), h('path', { d: 'M12 6.5v13' }))
    }
    function IconSliders({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M4 7h8M16 7h4M4 17h4M12 17h8' }), h('circle', { cx: 14, cy: 7, r: 2.2 }), h('circle', { cx: 10, cy: 17, r: 2.2 }))
    }
    function IconVolume({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M4 9.5h3.4L12 5.5v13L7.4 14.5H4z', fill: 'currentColor', stroke: 'none' }), h('path', { d: 'M15.5 8.5a4.5 4.5 0 0 1 0 7' }), h('path', { d: 'M18 6a8 8 0 0 1 0 12' }))
    }
    function IconMute({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M4 9.5h3.4L12 5.5v13L7.4 14.5H4z', fill: 'currentColor', stroke: 'none' }), h('path', { d: 'M16 9l5 6M21 9l-5 6' }))
    }
    function IconRepeat({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M17 4l3 3-3 3' }), h('path', { d: 'M4 10V9a2 2 0 0 1 2-2h14' }), h('path', { d: 'M7 20l-3-3 3-3' }), h('path', { d: 'M20 14v1a2 2 0 0 1-2 2H4' }))
    }
    function IconRepeatOne({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M17 4l3 3-3 3' }), h('path', { d: 'M4 10V9a2 2 0 0 1 2-2h14' }), h('path', { d: 'M7 20l-3-3 3-3' }), h('path', { d: 'M20 14v1a2 2 0 0 1-2 2H4' }), h('path', { d: 'M12 10v4' }), h('path', { d: 'M10.5 11.2L12 10l1.5 1.2' }))
    }
    function IconExternal({ size = 13 }) {
      return h(Svg, { size }, h('path', { d: 'M14 4h6v6' }), h('path', { d: 'M20 4l-9 9' }), h('path', { d: 'M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5' }))
    }
    function IconStar({ size = 16, filled = false }) {
      return h(Svg, { size, extra: filled ? { fill: 'currentColor', stroke: 'currentColor' } : undefined },
        h('path', { d: 'M12 3.6l2.55 5.17 5.7.83-4.13 4.02.98 5.68L12 16.62 6.9 19.3l.98-5.68L3.75 9.6l5.7-.83z' }))
    }
    function IconCheck({ size = 14 }) {
      return h(Svg, { size }, h('path', { d: 'M5 12.5l4.2 4L19 7' }))
    }
    function IconImage({ size = 16 }) {
      return h(Svg, { size }, h('rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 2 }), h('circle', { cx: 9, cy: 10, r: 1.6 }), h('path', { d: 'M4.5 17l4.5-4.2 3.5 3.1 3.2-2.8 3.8 4.1' }))
    }
    function IconFont({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M5 19L11.5 5h1.5L19 19' }), h('path', { d: 'M8 14h8' }))
    }
    function IconTrash({ size = 15 }) {
      return h(Svg, { size }, h('path', { d: 'M4 7h16' }), h('path', { d: 'M9 7V4.5h6V7' }), h('path', { d: 'M6.5 7l.8 12.5h9.4L17.5 7' }), h('path', { d: 'M10 11v5M14 11v5' }))
    }
    function IconNote({ size = 18 }) {
      return h(Svg, { size }, h('path', { d: 'M9 18V6l9-2v11' }), h('ellipse', { cx: 6.5, cy: 18.5, rx: 2.8, ry: 2.2, fill: 'currentColor', stroke: 'none' }), h('ellipse', { cx: 15.5, cy: 15.5, rx: 2.8, ry: 2.2, fill: 'currentColor', stroke: 'none' }))
    }
    function IconSpinner({ size = 18 }) {
      return h(Svg, { size, extra: { className: 'gf-spin' } }, h('circle', { cx: 12, cy: 12, r: 8.5, opacity: 0.25 }), h('path', { d: 'M20.5 12a8.5 8.5 0 0 0-8.5-8.5' }))
    }
    function IconWave({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M3 12h2l2-5 3 10 3-14 3 14 2-5h3' }))
    }

    // ---------------------------------------------------------------------
    // Player controller
    // ---------------------------------------------------------------------

    function createController(store) {
      const audio = new Audio()
      audio.preload = 'metadata'
      audio.volume = store.getSnapshot().settings.volume
      const objectUrls = new Set()
      let loadedId = null
      let disposed = false
      let toastTimer = null
      let toastSeq = 0
      let saveTimer = null
      let saveFailed = false
      let searchSeq = 0
      let lyricsSeq = 0
      let bgSeq = 0
      const paletteCache = new Map()
      let fontFace = null
      let lastFocused = null
      let ignoreAudioErrorsUntil = 0
      let libraryMetaTimer = null
      let tickTimer = null

      const set = (patch) => store.update(patch)
      const snapshot = () => store.getSnapshot()

      function notify(key, vars, tone) {
        if (disposed) return
        const id = ++toastSeq
        set({ toast: { id, key, vars: vars || null, tone: tone || 'info' } })
        if (toastTimer != null) clearTimeout(toastTimer)
        toastTimer = setTimeout(() => {
          toastTimer = null
          if (snapshot().toast != null && snapshot().toast.id === id) set({ toast: null })
        }, 3600)
      }

      function persistNow() {
        if (saveTimer != null) { clearTimeout(saveTimer); saveTimer = null }
        const settings = snapshot().settings
        const ok = storageSet(STORAGE_KEY, JSON.stringify(settings))
        if (!ok) {
          const withoutImage = { ...settings, bgImage: '' }
          const fallback = storageSet(STORAGE_KEY, JSON.stringify(withoutImage))
          if (!saveFailed) {
            saveFailed = true
            notify('toast.storageFull', null, 'error')
          }
          if (fallback) {
            set({ settings: withoutImage })
          }
        }
      }

      function schedulePersist() {
        if (saveTimer != null) clearTimeout(saveTimer)
        saveTimer = setTimeout(persistNow, 220)
      }

      function updateSettings(patch, options) {
        const previous = snapshot().settings
        const settings = { ...previous, ...patch }
        if (patch.autoOnlineLyrics === false) {
          lyricsSeq++
          if (snapshot().lyricsLoading) set({ lyricsLoading: false, lyricsLookup: 'idle' })
        }
        if (settings.volume !== previous.volume) {
          audio.volume = Math.min(1, Math.max(0, settings.volume))
          audio.muted = false
          set({ muted: false })
        }
        set({ settings })
        if (options == null || options.persist !== false) schedulePersist()
        return settings
      }

      function refreshAutoBackground() {
        const state = snapshot()
        const track = state.current
        const seed = track == null
          ? '云笺'
          : [track.title || '', track.artist || '', state.lyrics.raw.slice(0, 240) || ''].join('|')
        set({ autoBg: seedPalette(seed) })
        if (state.settings.bgMode !== 'auto' || track == null || !track.artwork || disposed) return
        const cached = paletteCache.get(track.artwork)
        if (cached != null) { set({ autoBg: cached }); return }
        const token = ++bgSeq
        coverPalette(track.artwork).then((palette) => {
          if (disposed || token !== bgSeq || snapshot().settings.bgMode !== 'auto') return
          if (paletteCache.size > 40) paletteCache.clear()
          paletteCache.set(track.artwork, palette)
          set({ autoBg: palette })
        }).catch(() => { /* The seed palette remains when the cover is cross-origin or unavailable. */ })
      }

      function setBgMode(mode) {
        if (mode !== 'auto' && mode !== 'preset' && mode !== 'image') return
        const settings = snapshot().settings
        const preset = PRESETS[settings.preset] || PRESETS.xuan
        const color = mode === 'preset' ? preset.color : settings.color === '#312822' ? '#f5efe3' : settings.color
        updateSettings({ bgMode: mode, color })
        if (mode === 'auto') refreshAutoBackground()
      }

      function setPreset(id) {
        const preset = PRESETS[id]
        if (preset == null) return
        updateSettings({ preset: id, bgMode: 'preset', color: preset.color })
      }

      async function copyText(text) {
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard != null && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(text)
            return true
          }
        } catch (_) { /* Fall through to the selection fallback. */ }
        try {
          if (typeof document === 'undefined' || document.body == null) return false
          const area = document.createElement('textarea')
          area.value = text
          area.style.position = 'fixed'
          area.style.opacity = '0'
          document.body.appendChild(area)
          area.select()
          const ok = document.execCommand('copy')
          area.remove()
          return ok
        } catch (_) {
          return false
        }
      }

      function ensureLoaded(track) {
        if (track == null || !track.src) return false
        if (loadedId !== track.id) {
          loadedId = track.id
          audio.src = track.src
          audio.load()
          set({ time: 0, duration: Number(track.duration) || 0, buffering: true })
        }
        return true
      }

      function stopTimeTicker() {
        if (tickTimer != null) {
          clearTimeout(tickTimer)
          tickTimer = null
        }
      }

      function startTimeTicker() {
        if (tickTimer != null || disposed) return
        const tick = () => {
          tickTimer = null
          if (disposed || audio.paused) return
          if (Number.isFinite(audio.currentTime)) set({ time: audio.currentTime })
          tickTimer = setTimeout(tick, 70)
        }
        tickTimer = setTimeout(tick, 70)
      }

      function play() {
        const state = snapshot()
        if (!state.current || !state.current.src) {
          notify('toast.needAudio', null, 'error')
          return
        }
        if (!ensureLoaded(state.current)) return
        if (state.playing) return
        if (audio.ended || (Number.isFinite(audio.duration) && audio.duration > 0 && audio.currentTime >= audio.duration - 0.05)) {
          audio.currentTime = 0
          set({ time: 0 })
        }
        const attempt = audio.play()
        if (attempt != null && typeof attempt.catch === 'function') {
          attempt.catch(() => {
            set({ playing: false, buffering: false })
            notify('toast.playError', null, 'error')
          })
        }
      }

      function pause() {
        audio.pause()
        stopTimeTicker()
        set({ playing: false })
      }

      function toggle() {
        if (snapshot().playing) pause()
        else play()
      }

      function seek(seconds) {
        const state = snapshot()
        const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : state.duration
        const target = Math.min(Math.max(0, Number(seconds) || 0), Math.max(0, duration))
        if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = target
        set({ time: target })
      }

      function seekBy(delta) {
        seek(snapshot().time + delta)
      }

      function selectTrack(track, queue, currentIndex, autoplay, keepLyrics) {
        if (track == null) return
        lyricsSeq++
        const nextQueue = Array.isArray(queue) ? queue : [track]
        const index = Number.isInteger(currentIndex) ? currentIndex : Math.max(0, nextQueue.findIndex((item) => item.id === track.id))
        if (loadedId !== track.id) {
          ignoreAudioErrorsUntil = Date.now() + 650
          audio.pause()
          audio.removeAttribute('src')
          audio.load()
          loadedId = null
        }
        set({
          current: track,
          queue: nextQueue,
          currentIndex: index,
          lyricsLoading: false,
          lyricsLookup: keepLyrics && snapshot().lyricsLookup !== 'loading' ? snapshot().lyricsLookup : 'idle',
          ...(keepLyrics ? {} : {
            lyrics: EMPTY_LYRICS,
            focusIndex: 0,
            offset: 0,
            draft: '',
            lyricsSource: 'empty',
            lyricsCredit: '',
            lyricsLookup: 'idle',
          }),
        })
        refreshAutoBackground()
        if (snapshot().settings.autoOnlineLyrics !== false && (!keepLyrics || snapshot().lyrics.lines.length === 0)) autoFetchLyrics(track)
        ensureLoaded(track)
        if (autoplay !== false) {
          const attempt = audio.play()
          if (attempt != null && typeof attempt.catch === 'function') {
            attempt.catch(() => {
              set({ playing: false, buffering: false })
              notify('toast.playError', null, 'error')
            })
          }
        }
      }

      function selectQueueIndex(index, autoplay) {
        const state = snapshot()
        if (state.queue.length === 0) return
        const targetIndex = ((index % state.queue.length) + state.queue.length) % state.queue.length
        selectTrack(state.queue[targetIndex], state.queue, targetIndex, autoplay, false)
      }

      function next() {
        const state = snapshot()
        if (state.queue.length < 2) {
          seek(0)
          return
        }
        selectQueueIndex(state.currentIndex + 1, state.playing)
      }

      function prev() {
        const state = snapshot()
        if (state.time > 3) { seek(0); return }
        if (state.queue.length < 2) { seek(0); return }
        selectQueueIndex(state.currentIndex - 1, state.playing)
      }

      function handleEnded() {
        stopTimeTicker()
        const state = snapshot()
        if (state.settings.repeat === 'one') {
          audio.currentTime = 0
          const attempt = audio.play()
          if (attempt != null && typeof attempt.catch === 'function') attempt.catch(() => set({ playing: false }))
          return
        }
        const last = state.currentIndex >= state.queue.length - 1
        if (last && state.settings.repeat === 'off') {
          set({ playing: false, time: state.duration })
          return
        }
        selectQueueIndex(last ? 0 : state.currentIndex + 1, true)
      }

      function cycleRepeat() {
        const order = { all: 'one', one: 'off', off: 'all' }
        updateSettings({ repeat: order[snapshot().settings.repeat] || 'all' })
      }

      function toggleMute() {
        const muted = !audio.muted
        audio.muted = muted
        set({ muted })
      }

      function setVolume(value) {
        const volume = Math.min(1, Math.max(0, Number(value) || 0))
        audio.muted = false
        set({ muted: false })
        updateSettings({ volume })
      }

      function updateMeta(patch) {
        const state = snapshot()
        if (state.current == null) return
        const current = { ...state.current, ...patch }
        if (typeof current.title !== 'string') current.title = ''
        if (typeof current.artist !== 'string') current.artist = ''
        if (typeof current.album !== 'string') current.album = ''
        const queue = state.queue.map((track, index) => (index === state.currentIndex ? current : track))
        set({ current, queue })
        if (current.libraryId != null) {
          if (libraryMetaTimer != null) clearTimeout(libraryMetaTimer)
          libraryMetaTimer = setTimeout(() => {
            libraryMetaTimer = null
            persistCurrentLyrics(snapshot().draft)
          }, 500)
        }
      }

      function applyLyrics(raw, options) {
        const opts = options || {}
        const source = opts.source || 'user'
        if (source === 'user' || source === 'converted') lyricsSeq++
        const lyrics = parseLyrics(raw)
        set({
          lyrics,
          draft: String(raw == null ? '' : raw),
          offset: Math.min(10, Math.max(-10, lyrics.offset || 0)),
          focusIndex: 0,
          lyricsSource: source,
          lyricsCredit: opts.credit || '',
          lyricsLoading: false,
          lyricsLookup: source === 'online' ? 'found' : 'idle',
        })
        if (!opts.silent) notify(lyrics.lines.length > 0 ? 'toast.lyricsApplied' : 'toast.lyricsCleared', null, 'success')
        if (snapshot().settings.bgMode === 'auto') refreshAutoBackground()
        persistCurrentLyrics(String(raw == null ? '' : raw))
      }

      function clearLyrics() {
        lyricsSeq++
        set({
          lyrics: EMPTY_LYRICS,
          draft: '',
          offset: 0,
          focusIndex: 0,
          lyricsSource: 'empty',
          lyricsCredit: '',
          lyricsLoading: false,
          lyricsLookup: 'idle',
        })
        notify('toast.lyricsCleared', null, 'success')
        if (snapshot().settings.bgMode === 'auto') refreshAutoBackground()
        persistCurrentLyrics('')
      }

      function normalizeLookup(value) {
        return String(value == null ? '' : value).toLowerCase().replace(/[^0-9a-z\u3400-\u4dbf\u4e00-\u9fff]+/g, '')
      }

      function pickLyricsRecord(records, track, duration, alternateTitle) {
        const list = (Array.isArray(records) ? records : [records]).filter((record) => record != null
          && (typeof record.syncedLyrics === 'string' || typeof record.plainLyrics === 'string'))
        if (list.length === 0) return null
        const title = normalizeLookup(track.title)
        const alternate = normalizeLookup(alternateTitle)
        const artist = normalizeLookup(track.artist)
        let best = null
        for (const record of list) {
          const recordTitle = normalizeLookup(record.trackName)
          const recordArtist = normalizeLookup(record.artistName)
          const titleMatch = title !== '' && recordTitle !== ''
            && (recordTitle === title
              || (title.length >= 2 && recordTitle.indexOf(title) >= 0)
              || (recordTitle.length >= 2 && title.indexOf(recordTitle) >= 0))
          const alternateMatch = alternate !== '' && recordTitle === alternate
          if (!titleMatch && !alternateMatch) continue
          let score = 0
          if (typeof record.syncedLyrics === 'string' && record.syncedLyrics.trim() !== '') score += 8
          if (recordTitle === title) score += 5
          if (alternateMatch) score += 3
          if (artist !== '' && recordArtist !== '' && (recordArtist.indexOf(artist) >= 0 || artist.indexOf(recordArtist) >= 0)) score += 3
          if (duration > 0 && Number.isFinite(Number(record.duration))) score += Math.max(0, 5 - Math.abs(Number(record.duration) - duration) / 15)
          if (best == null || score > best.score) best = { record, score }
        }
        return best == null ? null : best.record
      }

      function fetchOnlineLyrics(track, options) {
        const opts = options || {}
        const target = track || snapshot().current
        if (target == null || disposed) return Promise.resolve()
        const state = snapshot()
        if (!opts.force && (state.lyricsSource === 'user' || state.lyricsSource === 'converted')) return Promise.resolve()
        const seq = ++lyricsSeq
        set({ lyricsLoading: true, lyricsLookup: 'loading', lyricsCredit: '' })
        const duration = Number(target.fullDuration) || Number(target.duration) || Number(state.duration) || 0
        const title = String(target.title || '').trim()
        const artist = String(target.artist || '').trim()
        const album = String(target.album || '').trim()
        if (title === '') { set({ lyricsLoading: false, lyricsLookup: 'missing', lyricsCredit: '' }); return Promise.resolve() }
        const getParams = new URLSearchParams({ track_name: title })
        if (artist !== '' && artist !== '本地音源') getParams.set('artist_name', artist)
        if (album !== '') getParams.set('album_name', album)
        if (duration > 0) getParams.set('duration', String(Math.round(duration)))
        const getUrl = 'https://lrclib.net/api/get?' + getParams.toString()
        const searchTerms = [title, artist].filter((part) => part !== '' && part !== '本地音源').join(' ')
        const searchUrl = 'https://lrclib.net/api/search?q=' + encodeURIComponent(searchTerms)
        const queryFallback = state.current != null && state.current.source === 'apple'
          && state.search != null && typeof state.search.query === 'string'
          && state.search.query.trim() !== '' && normalizeLookup(state.search.query) !== normalizeLookup(title)
          ? state.search.query.trim()
          : ''
        const run = async () => {
          let record = null
          try {
            record = pickLyricsRecord(await fetchJson(getUrl, 7000), target, duration)
          } catch (_) { /* A missing exact match falls through to search. */ }
          if (record == null) {
            try {
              const rows = await fetchJson(searchUrl, 8000)
              record = pickLyricsRecord(rows, target, duration)
            } catch (_) {
              if (seq === lyricsSeq) {
                set({ lyricsLoading: false, lyricsLookup: 'error', lyricsCredit: '' })
                if (opts.manual) notify('lyrics.onlineError', null, 'error')
              }
              return
            }
          }
          if (record == null && searchTerms !== title) {
            try {
              const rows = await fetchJson('https://lrclib.net/api/search?q=' + encodeURIComponent(title), 8000)
              record = pickLyricsRecord(rows, target, duration, title)
            } catch (_) { /* The first search was reachable; a title-only retry is best-effort. */ }
          }
          if (record == null && queryFallback !== '') {
            try {
              const rows = await fetchJson('https://lrclib.net/api/search?q=' + encodeURIComponent(queryFallback), 8000)
              record = pickLyricsRecord(rows, target, duration, queryFallback)
            } catch (_) { /* The search page query is a final best-effort match. */ }
          }
          if (seq !== lyricsSeq) return
          if (record == null) {
            set({ lyricsLoading: false, lyricsLookup: 'missing', lyricsCredit: '' })
            if (opts.manual) notify('lyrics.onlineMissing', null, 'error')
            return
          }
          const synced = String(record.syncedLyrics || '').trim()
          const plain = String(record.plainLyrics || '').trim()
          if (synced !== '') {
            applyLyrics(synced, { source: 'online', credit: 'LRCLIB', silent: true })
            set({ lyricsLoading: false, lyricsLookup: 'found', lyricsCredit: 'LRCLIB' })
            notify('lyrics.onlineFound', { title: record.trackName || title }, 'success')
          } else if (plain !== '') {
            applyLyrics(plain, { source: 'online-plain', credit: 'LRCLIB', silent: true })
            set({ lyricsLoading: false, lyricsLookup: 'found', lyricsCredit: 'LRCLIB' })
            notify('lyrics.onlinePlain', { title: record.trackName || title }, 'success')
          } else {
            set({ lyricsLoading: false, lyricsLookup: 'missing' })
            if (opts.manual) notify('lyrics.onlineMissing', null, 'error')
          }
        }
        return run()
      }

      function autoFetchLyrics(track) {
        return fetchOnlineLyrics(track, { manual: false })
      }

      function convertToLrc(duration) {
        const state = snapshot()
        const raw = String(state.draft || state.lyrics.raw || '').trim()
        if (raw === '') { notify('lyrics.needText', null, 'error'); return }
        if (parseLyrics(raw).timed) { notify('lyrics.alreadyTimed', null, 'info'); return }
        const total = Number(duration) || Number(state.current && state.current.fullDuration)
          || Number(state.duration) || Number(state.current && state.current.duration) || 0
        const lineCount = raw.split(/\r?\n/).filter((line) => line.trim() !== '').length
        const effective = total > 3 ? total : lineCount * 4 + 3
        const lrc = plainToLrc(raw, effective)
        set({ draft: lrc })
        applyLyrics(lrc, { source: 'converted', silent: true })
        notify('lyrics.converted', { duration: formatClock(effective) }, 'success')
      }

      async function copyAssistantPrompt() {
        const state = snapshot()
        const prompt = makeAssistantPrompt(
          state.current,
          state.draft || state.lyrics.raw,
          Number(state.current && state.current.fullDuration) || Number(state.duration) || 0,
        )
        const ok = await copyText(prompt)
        notify(ok ? 'lyrics.promptCopied' : 'lyrics.promptCopyFailed', null, ok ? 'success' : 'error')
      }

      function toggleFavorite(track) {
        const state = snapshot()
        const target = track || state.current
        if (target == null) return
        const favorites = Array.isArray(state.favorites) ? state.favorites : []
        const exists = favorites.some((item) => item.id === target.id)
        const stored = {
          ...target,
          src: target.source === 'local' ? target.src : safeHttpUrl(target.src),
          artwork: safeHttpUrl(target.artwork),
          appleUrl: safeHttpUrl(target.appleUrl),
        }
        const next = exists ? favorites.filter((item) => item.id !== target.id) : [...favorites, stored].slice(-120)
        const persisted = next.map((item) => item.source === 'local' ? { ...item, src: '' } : item)
        set({ favorites: next })
        const ok = storageSet(FAVORITES_KEY, JSON.stringify(persisted))
        notify(exists ? 'toast.favoriteRemoved' : 'toast.favoriteAdded', { title: target.title }, 'success')
        if (!ok) notify('toast.storageFull', null, 'error')
      }

      function playFavorite(track) {
        if (track == null) return
        if (!track.src) {
          if (track.libraryId != null) {
            playSavedTrack({ id: track.libraryId })
            return
          }
          notify('toast.favoriteNeedFile', { title: track.title }, 'error')
          return
        }
        const queue = (snapshot().favorites || []).filter((item) => item.src)
        const index = Math.max(0, queue.findIndex((item) => item.id === track.id))
        selectTrack(track, queue.length > 0 ? queue : [track], index, true, false)
      }

      function rebindLocalFavorite(track) {
        const state = snapshot()
        const favorites = Array.isArray(state.favorites) ? state.favorites : []
        const old = favorites.find((item) => item.source === 'local' && !item.src
          && normalizeLookup(item.title) === normalizeLookup(track.title)
          && normalizeLookup(item.artist) === normalizeLookup(track.artist))
        if (old == null) return
        const next = favorites.map((item) => item === old ? { ...track } : item)
        const persisted = next.map((item) => item.source === 'local' ? { ...item, src: '' } : item)
        set({ favorites: next })
        storageSet(FAVORITES_KEY, JSON.stringify(persisted))
      }


      function setDraft(value) {
        lyricsSeq++
        const patch = { draft: String(value == null ? '' : value) }
        if (snapshot().lyricsLoading) {
          patch.lyricsLoading = false
          patch.lyricsLookup = 'idle'
        }
        set(patch)
      }

      function setOffset(value) {
        const offset = Math.min(10, Math.max(-10, Number(value) || 0))
        set({ offset })
      }

      function setFocusIndex(index) {
        const state = snapshot()
        if (state.lyrics.timed) {
          const line = state.lyrics.lines[index]
          if (line != null && line.time != null) seek(line.time - state.offset)
          return
        }
        const max = Math.max(0, state.lyrics.lines.length - 1)
        set({ focusIndex: Math.min(max, Math.max(0, index)) })
      }

      function loadLibrary() {
        set({ libraryLoading: true })
        return libraryList().then((rows) => {
          set({ library: rows, libraryLoading: false })
        }).catch(() => {
          set({ libraryLoading: false })
        })
      }

      function saveLocalRecord(track, file, lrcText) {
        if (track == null || track.libraryId == null || file == null) return Promise.resolve()
        const record = {
          id: track.libraryId,
          title: track.title,
          artist: track.artist,
          album: track.album || '',
          duration: Number(track.duration) || 0,
          createdAt: Date.now(),
          audioName: file.name || '',
          audioType: file.type || '',
          audioBlob: file,
          lrcText: String(lrcText || ''),
        }
        return libraryPut(record).then(() => libraryList()).then((rows) => {
          set({ library: rows })
          notify('toast.librarySaved', { title: track.title }, 'success')
        }).catch(() => {
          notify('toast.librarySaveError', null, 'error')
        })
      }

      function persistCurrentLyrics(raw) {
        const track = snapshot().current
        if (track == null || track.libraryId == null) return Promise.resolve()
        return libraryGet(track.libraryId).then((record) => {
          if (record == null) return undefined
          return libraryPut({ ...record, lrcText: String(raw == null ? '' : raw), title: track.title, artist: track.artist, album: track.album || '', duration: Number(track.duration) || record.duration || 0 })
        }).then(() => libraryList()).then((rows) => set({ library: rows })).catch(() => {})
      }

      async function playSavedTrack(saved) {
        if (saved == null || saved.id == null) return
        try {
          const record = await libraryGet(saved.id)
          if (record == null || record.audioBlob == null) throw new Error('missing audio')
          const src = URL.createObjectURL(record.audioBlob)
          objectUrls.add(src)
          const track = {
            id: 'library-' + record.id,
            libraryId: record.id,
            title: record.title || '本地音乐',
            artist: record.artist || '本地音源',
            album: record.album || '',
            artwork: '',
            src,
            source: 'local',
            duration: Number(record.duration) || 0,
            appleUrl: '',
          }
          selectTrack(track, [track], 0, true, false)
          if (String(record.lrcText || '').trim() !== '') {
            applyLyrics(record.lrcText, { source: 'user', silent: true })
          }
          notify('toast.libraryLoaded', { title: track.title }, 'success')
        } catch (_) {
          notify('toast.libraryLoadError', null, 'error')
        }
      }

      async function removeSavedTrack(id) {
        try {
          await libraryDelete(id)
          set({ library: (snapshot().library || []).filter((row) => row.id !== id) })
          notify('toast.libraryRemoved', null, 'success')
        } catch (_) {
          notify('toast.librarySaveError', null, 'error')
        }
      }

      async function importFiles(files) {
        const list = Array.from(files || [])
        const audio = list.find((file) => (file.type && file.type.indexOf('audio/') === 0) || hasAudioExtension(file.name))
        const lyric = list.find((file) => /\.(lrc|txt|lyric)$/i.test(file.name || '') || /^text\//i.test(file.type || ''))
        if (audio == null && lyric == null) { notify('toast.notAudio', null, 'error'); return }
        if (audio == null) {
          try {
            const text = await readLyricsFile(lyric)
            applyLyrics(text)
            notify('toast.lyricsFile', null, 'success')
          } catch (_) {
            notify('toast.lyricsFileError', null, 'error')
          }
          return
        }
        let lrcText = ''
        if (lyric != null) {
          try { lrcText = await readLyricsFile(lyric) } catch (_) { notify('toast.lyricsFileError', null, 'error') }
        }
        loadLocalFile(audio, { lrcText })
      }

      function loadLocalFile(file, options) {
        if (file == null) return
        const opts = options || {}
        const looksAudio = (file.type && file.type.indexOf('audio/') === 0) || hasAudioExtension(file.name)
        if (!looksAudio) { notify('toast.notAudio', null, 'error'); return }
        const info = parseTrackName(file.name)
        let src
        try { src = URL.createObjectURL(file) } catch (_) { notify('toast.notAudio', null, 'error'); return }
        const track = {
          id: 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
          libraryId: 'lib-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
          title: info.title,
          artist: info.artist,
          album: '',
          artwork: '',
          src,
          source: 'local',
          duration: 0,
          appleUrl: '',
        }
        objectUrls.add(src)
        const state = snapshot()
        const queue = [...state.queue, track]
        selectTrack(track, queue, queue.length - 1, true, false)
        if (opts.lrcText != null && String(opts.lrcText).trim() !== '') {
          applyLyrics(opts.lrcText, { source: 'user', silent: true })
        }
        rebindLocalFavorite(track)
        saveLocalRecord(track, file, opts.lrcText || '')
        notify('toast.localLoaded', { title: track.title }, 'success')
      }

      function searchTracks(rawQuery) {
        const query = String(rawQuery == null ? '' : rawQuery).trim()
        if (query === '') { notify('search.needQuery', null, 'error'); return Promise.resolve() }
        const seq = ++searchSeq
        set({ search: { ...snapshot().search, query, status: 'loading', error: '', results: [] } })
        const params = new URLSearchParams({
          term: query,
          media: 'music',
          entity: 'song',
          limit: '24',
          country: 'US',
          lang: 'zh_cn',
        })
        const url = 'https://itunes.apple.com/search?' + params.toString()
        return (async () => {
          let data
          try {
            data = await fetchJson(url, 9000)
          } catch (_) {
            try {
              data = await jsonpJson(url, 12000)
            } catch (_) {
              if (seq === searchSeq) set({ search: { ...snapshot().search, status: 'error', error: 'search.error' } })
              return
            }
          }
          if (seq !== searchSeq) return
          const results = []
          const seen = new Set()
          const rows = data != null && Array.isArray(data.results) ? data.results : []
          for (const row of rows) {
            const preview = safeHttpUrl(row.previewUrl)
            if (!preview || seen.has(String(row.trackId))) continue
            seen.add(String(row.trackId))
            const art = safeHttpUrl(String(row.artworkUrl100 || row.artworkUrl60 || '').replace(/\/\d+x\d+bb\.(jpg|png|webp)$/i, '/300x300bb.$1'))
            results.push({
              id: 'apple-' + String(row.trackId),
              title: String(row.trackName || ''),
              artist: String(row.artistName || ''),
              album: String(row.collectionName || ''),
              artwork: art,
              src: preview,
              source: 'apple',
              duration: 30,
              fullDuration: Math.max(1, Math.round(Number(row.trackTimeMillis) / 1000) || 0),
              appleUrl: safeHttpUrl(row.trackViewUrl),
            })
          }
          set({ search: { ...snapshot().search, status: results.length > 0 ? 'ready' : 'empty', results, error: '' } })
        })()
      }

      function playSearchResult(track) {
        const state = snapshot()
        if (track == null) return
        const queue = state.search.results.length > 0 ? state.search.results : [track]
        const index = Math.max(0, queue.findIndex((item) => item.id === track.id))
        selectTrack(track, queue, index, true, false)
        notify('toast.onlineLoaded', { title: track.title }, 'success')
      }

      function setView(view) {
        set({ view })
      }

      function open() {
        lastFocused = document.activeElement
        set({ open: true })
      }

      function close() {
        set({ open: false })
        if (lastFocused != null && typeof lastFocused.focus === 'function') {
          setTimeout(() => {
            try { lastFocused.focus() } catch (_) { /* The originating control may have unmounted. */ }
          }, 0)
        }
      }

      function toggleOpen() {
        if (snapshot().open) close()
        else open()
      }

      function openExternal(url) {
        if (!safeHttpUrl(url)) return
        window.open(url, '_blank', 'noopener,noreferrer')
      }

      function resizeImage(file) {
        return new Promise((resolve, reject) => {
          if (!file || !file.type || file.type.indexOf('image/') !== 0) { reject(new Error('not an image')); return }
          if (file.size > 18 * 1024 * 1024) { reject(new Error('too large')); return }
          const objectUrl = URL.createObjectURL(file)
          const image = new Image()
          image.onload = () => {
            try {
              const max = 1800
              const scale = Math.min(1, max / Math.max(image.naturalWidth || 1, image.naturalHeight || 1))
              const width = Math.max(1, Math.round((image.naturalWidth || 1) * scale))
              const height = Math.max(1, Math.round((image.naturalHeight || 1) * scale))
              const canvas = document.createElement('canvas')
              canvas.width = width
              canvas.height = height
              const context = canvas.getContext('2d')
              context.drawImage(image, 0, 0, width, height)
              let dataUrl = ''
              try { dataUrl = canvas.toDataURL('image/webp', 0.8) } catch (_) { dataUrl = '' }
              if (!dataUrl || dataUrl.indexOf('data:image/') !== 0) dataUrl = canvas.toDataURL('image/jpeg', 0.82)
              URL.revokeObjectURL(objectUrl)
              resolve(dataUrl)
            } catch (error) {
              URL.revokeObjectURL(objectUrl)
              reject(error)
            }
          }
          image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('decode failed')) }
          image.src = objectUrl
        })
      }

      async function uploadBackground(file) {
        try {
          const dataUrl = await resizeImage(file)
          const color = snapshot().settings.color === '#312822' ? '#f5efe3' : snapshot().settings.color
          updateSettings({ bgImage: dataUrl, bgMode: 'image', color })
          notify('toast.bgLoaded', null, 'success')
        } catch (error) {
          notify(error != null && error.message === 'too large' ? 'toast.imageTooLarge' : 'toast.bgError', null, 'error')
        }
      }

      async function uploadFont(file) {
        if (file == null) return
        if (file.size > 12 * 1024 * 1024) { notify('toast.fontTooLarge', null, 'error'); return }
        try {
          const buffer = await file.arrayBuffer()
          const face = new FontFace('Yunjian User Font', buffer)
          await face.load()
          document.fonts.add(face)
          if (fontFace != null) {
            try { document.fonts.delete(fontFace) } catch (_) { /* The old face may already be gone. */ }
          }
          fontFace = face
          set({ customFontReady: true })
          updateSettings({ fontId: 'custom' })
          notify('toast.fontLoaded', null, 'success')
        } catch (_) {
          notify('toast.fontError', null, 'error')
        }
      }

      function resetStyle() {
        const current = snapshot().settings
        updateSettings({
          ...DEFAULT_SETTINGS,
          volume: current.volume,
          repeat: current.repeat,
          autoOnlineLyrics: current.autoOnlineLyrics,
          bgImage: '',
          bgMode: 'auto',
        })
        refreshAutoBackground()
        notify('toast.resetDone', null, 'success')
      }

      function dispose() {
        if (disposed) return
        disposed = true
        if (toastTimer != null) clearTimeout(toastTimer)
        if (saveTimer != null) clearTimeout(saveTimer)
        if (libraryMetaTimer != null) clearTimeout(libraryMetaTimer)
        stopTimeTicker()
        persistNow()
        audio.pause()
        audio.removeAttribute('src')
        try { audio.load() } catch (_) { /* The media element is already detached. */ }
        for (const url of objectUrls) {
          try { URL.revokeObjectURL(url) } catch (_) { /* Already revoked. */ }
        }
        objectUrls.clear()
        if (fontFace != null) {
          try { document.fonts.delete(fontFace) } catch (_) { /* Already gone. */ }
          fontFace = null
        }
      }

      audio.addEventListener('play', () => {
        set({ playing: true })
        startTimeTicker()
      })
      audio.addEventListener('pause', () => {
        stopTimeTicker()
        set({ playing: false, buffering: false })
      })
      audio.addEventListener('timeupdate', () => {
        if (!Number.isFinite(audio.currentTime)) return
        set({ time: audio.currentTime })
      })
      audio.addEventListener('loadedmetadata', () => {
        const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : snapshot().current.duration
        set({ duration: Number.isFinite(duration) ? duration : 0, buffering: false })
        if (snapshot().current != null && snapshot().current.libraryId != null) persistCurrentLyrics(snapshot().draft)
      })
      audio.addEventListener('durationchange', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) set({ duration: audio.duration })
      })
      audio.addEventListener('waiting', () => set({ buffering: true }))
      audio.addEventListener('playing', () => set({ buffering: false, playing: true }))
      audio.addEventListener('canplay', () => set({ buffering: false }))
      audio.addEventListener('ended', handleEnded)
      audio.addEventListener('error', () => {
        if (!audio.currentSrc) return
        if (Date.now() < ignoreAudioErrorsUntil) return
        stopTimeTicker()
        set({ playing: false, buffering: false })
        notify('toast.playError', null, 'error')
      })

      return {
        play, pause, toggle, seek, seekBy, next, prev, cycleRepeat, toggleMute, setVolume,
        updateSettings, updateMeta, applyLyrics, clearLyrics, setOffset, setFocusIndex, setDraft,
        fetchOnlineLyrics, autoFetchLyrics, convertToLrc, copyAssistantPrompt,
        refreshAutoBackground, setBgMode, setPreset, toggleFavorite, playFavorite,
        loadLibrary, playSavedTrack, removeSavedTrack, importFiles,
        loadLocalFile, searchTracks, playSearchResult, setView, open, close, toggleOpen,
        openExternal, uploadBackground, uploadFont, resetStyle, notify, dispose,
        getAudio: () => audio,
      }
    }

    // ---------------------------------------------------------------------
    // Network helpers
    // ---------------------------------------------------------------------

    function fetchJson(url, timeoutMs) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      return fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
        .then((response) => {
          if (!response.ok) throw new Error('HTTP ' + response.status)
          return response.json()
        })
        .finally(() => clearTimeout(timer))
    }

    function jsonpJson(url, timeoutMs) {
      return new Promise((resolve, reject) => {
        const callback = '__yunjianJsonp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
        const script = document.createElement('script')
        let settled = false
        const cleanup = () => {
          try { delete window[callback] } catch (_) { window[callback] = undefined }
          if (script.parentNode != null) script.parentNode.removeChild(script)
        }
        const finish = (ok, value) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          cleanup()
          if (ok) resolve(value)
          else reject(value)
        }
        window[callback] = (data) => finish(true, data)
        script.onerror = () => finish(false, new Error('jsonp failed'))
        script.src = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'callback=' + encodeURIComponent(callback)
        script.async = true
        const timer = setTimeout(() => finish(false, new Error('jsonp timeout')), timeoutMs)
        document.head.appendChild(script)
      })
    }

    // ---------------------------------------------------------------------
    // Render helpers
    // ---------------------------------------------------------------------

    function ModalToggle({ checked, onChange, label }) {
      return h('button', {
        type: 'button',
        className: 'gf-switch',
        role: 'switch',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': label,
        onClick: () => onChange(!checked),
      }, h('span', { className: 'gf-switch-knob' }))
    }

    function BackgroundSwatch({ id, active, onSelect, label }) {
      return h('button', {
        type: 'button',
        className: 'gf-swatch' + (active ? ' is-active' : ''),
        'aria-label': label,
        'aria-pressed': active ? 'true' : 'false',
        'data-preset': id,
        onClick: () => onSelect(id),
      },
      h('span', { className: 'gf-swatch-preview' }),
      h('span', { className: 'gf-swatch-label' }, label))
    }

    function VerseLine({ text, className, onClick, title, keyId }) {
      if (!text) return h('div', { className: 'gf-ghost is-placeholder', 'aria-hidden': true, key: keyId }, '·')
      return h('button', {
        type: 'button',
        className: className,
        title,
        onClick,
        key: keyId,
      }, text)
    }

    function StampArt({ artwork, alt, seal, onError }) {
      const [broken, setBroken] = React.useState(false)
      React.useEffect(() => setBroken(false), [artwork])
      const showImage = !broken && typeof artwork === 'string' && artwork.length > 0
      return h('div', { className: 'gf-stamp', 'aria-hidden': true },
        h('div', { className: 'gf-stamp-frame' },
          showImage
            ? h('img', {
              src: artwork,
              alt: '',
              loading: 'lazy',
              referrerPolicy: 'no-referrer',
              onError: () => { setBroken(true); if (onError) onError() },
            })
            : h('div', { className: 'gf-stamp-fallback' }, h(StampMountains))),
        h('div', { className: 'gf-seal', title: seal }, h('span', null, seal)))
    }

    function StampMountains() {
      return h('svg', { viewBox: '0 0 100 100', className: 'gf-stamp-svg', 'aria-hidden': true },
        h('defs', null,
          h('linearGradient', { id: 'gf-stamp-sky', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0', stopColor: '#4a4c4b' }),
            h('stop', { offset: '0.55', stopColor: '#7d5a50' }),
            h('stop', { offset: '1', stopColor: '#a33335' }))),
        h('rect', { width: '100', height: '100', fill: 'url(#gf-stamp-sky)' }),
        h('circle', { cx: '67', cy: '28', r: '12', fill: '#efe3c8', opacity: '0.72' }),
        h('path', { d: 'M0 72 L18 49 L31 62 L48 40 L66 61 L79 51 L100 72 L100 100 L0 100 Z', fill: '#1c1918', opacity: '0.7' }),
        h('path', { d: 'M0 84 L24 66 L40 78 L62 60 L78 73 L100 63 L100 100 L0 100 Z', fill: '#0e0d0d', opacity: '0.85' }),
        h('path', { d: 'M12 100 C22 84 31 84 40 93 C49 78 60 80 71 91 C80 78 89 82 100 90', fill: 'none', stroke: '#d8c6a4', strokeWidth: '1.4', opacity: '0.55' }))
    }

    function InkScene() {
      return h('svg', { className: 'gf-ink-scene', viewBox: '0 0 460 900', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true },
        h('defs', null,
          h('linearGradient', { id: 'gf-ink-moon', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0', stopColor: '#f4e7ca' }),
            h('stop', { offset: '1', stopColor: '#c79f6f' })),
          h('linearGradient', { id: 'gf-ink-far', x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0', stopColor: 'currentColor', stopOpacity: '0.08' }),
            h('stop', { offset: '1', stopColor: 'currentColor', stopOpacity: '0.32' }))),
        h('circle', { cx: '329', cy: '224', r: '66', fill: 'url(#gf-ink-moon)', opacity: '0.16' }),
        h('circle', { cx: '329', cy: '224', r: '43', fill: 'url(#gf-ink-moon)', opacity: '0.11' }),
        h('path', { d: 'M-30 650 L48 566 L95 610 L155 520 L213 604 L264 552 L326 612 L382 544 L470 626 L470 900 L-30 900 Z', fill: 'url(#gf-ink-far)' }),
        h('path', { d: 'M-30 726 L56 636 L111 684 L176 594 L235 678 L292 626 L356 695 L410 642 L490 708 L490 900 L-30 900 Z', fill: 'currentColor', opacity: '0.16' }),
        h('path', { d: 'M-30 804 L61 738 L125 782 L196 710 L258 780 L328 720 L375 766 L430 728 L490 770 L490 900 L-30 900 Z', fill: 'currentColor', opacity: '0.26' }),
        h('path', { d: 'M-20 774 C76 754 122 793 198 774 C282 752 334 792 480 766', fill: 'none', stroke: 'currentColor', strokeWidth: '1.1', opacity: '0.16' }),
        h('path', { d: 'M-20 826 C82 812 145 838 224 822 C314 802 374 836 480 818', fill: 'none', stroke: 'currentColor', strokeWidth: '0.8', opacity: '0.11' }),
        h('path', { d: 'M376 96 C406 132 400 194 365 232 C338 260 335 291 357 322', fill: 'none', stroke: '#b34639', strokeWidth: '1.2', opacity: '0.3' }),
        h('circle', { cx: '357', cy: '322', r: '2.3', fill: '#b34639', opacity: '0.42' }))
    }

    function Particles() {
      return h('div', { className: 'gf-particles', 'aria-hidden': true },
        Array.from({ length: 13 }, (_, index) => h('span', {
          key: index,
          style: {
            '--gf-x': (6 + ((index * 37) % 88)) + '%',
            '--gf-delay': (index * 1.7) + 's',
            '--gf-dur': (11 + (index % 5) * 2.4) + 's',
            '--gf-size': (1 + (index % 3)) + 'px',
          },
        })))
    }

    // ---------------------------------------------------------------------
    // Main React components
    // ---------------------------------------------------------------------

    function FooterAction({ wide, t, store, controller }) {
      const state = usePlayer(store)
      const tr = React.useMemo(() => makeT(t), [t])
      return h('button', {
        type: 'button',
        className: 'gf-foot' + (wide ? ' is-wide' : ' is-rail') + (state.open ? ' is-open' : ''),
        'aria-label': tr('action.open'),
        'aria-haspopup': 'dialog',
        'aria-expanded': state.open ? 'true' : 'false',
        title: tr('action.open'),
        onClick: () => controller.toggleOpen(),
      },
      h('span', { className: 'gf-foot-icon' }, h(IconNote, { size: 18 })),
      wide ? h('span', { className: 'gf-foot-label' }, tr('action.label')) : null,
      state.playing ? h('span', { className: 'gf-eq', 'aria-hidden': true },
        h('i', null), h('i', null), h('i', null)) : null)
    }

    function PlayerOverlay({ t, store, controller }) {
      const state = usePlayer(store)
      const tr = React.useMemo(() => makeT(t), [t])
      const panelRef = React.useRef(null)

      React.useEffect(() => {
        if (!state.open) return undefined
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            controller.close()
            return
          }
          if (event.key === 'Tab') {
            const panel = panelRef.current
            if (panel != null) {
              const focusable = [...panel.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
                .filter((element) => element.getClientRects().length > 0)
              if (focusable.length === 0) {
                event.preventDefault()
                panel.focus()
                return
              }
              const first = focusable[0]
              const last = focusable[focusable.length - 1]
              if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
              } else if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
                event.preventDefault()
                last.focus()
              }
            }
            return
          }
          const target = event.target
          const tag = target != null && target.tagName ? String(target.tagName).toLowerCase() : ''
          if (target != null && (target.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' || tag === 'a')) return
          if (event.code === 'Space') {
            event.preventDefault()
            controller.toggle()
          } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            controller.seekBy(5)
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            controller.seekBy(-5)
          }
        }
        document.addEventListener('keydown', onKeyDown)
        const focusTimer = setTimeout(() => {
          if (panelRef.current != null) panelRef.current.focus()
        }, 30)
        return () => {
          document.removeEventListener('keydown', onKeyDown)
          clearTimeout(focusTimer)
        }
      }, [state.open, controller])

      if (!state.open) return null
      const settings = state.settings
      const preset = PRESETS[settings.preset] || PRESETS.xuan
      const style = {
        '--gf-bg': preset.background,
        '--gf-text': settings.color,
        '--gf-lyric-font': fontStack(settings),
        '--gf-size': settings.size + 'px',
        '--gf-align': settings.align,
        '--gf-line-gap': String(settings.lineGap),
        '--gf-dim': String(settings.bgDim),
        '--gf-bg-image': settings.bgImage ? 'url("' + settings.bgImage + '")' : 'none',
        '--gf-shadow': settings.shadow ? '0 3px 22px rgba(0,0,0,0.56)' : 'none',
      }
      const rootClass = 'gf-root' + (preset.dark ? '' : ' gf-light') + (settings.vertical ? ' gf-vertical' : '')
      return h('div', { className: rootClass, style },
        h('div', { className: 'gf-backdrop', onMouseDown: () => controller.close() }),
        h('section', {
          className: 'gf-drawer',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': tr('brand.name') + ' · ' + tr('brand.sub'),
          ref: panelRef,
          tabIndex: -1,
          onMouseDown: (event) => event.stopPropagation(),
        },
        h('div', { className: 'gf-art' }),
        h('div', { className: 'gf-art-image' }),
        h('div', { className: 'gf-art-veil' }),
        h('div', { className: 'gf-glow' }),
        h(InkScene),
        h(Particles),
        h('div', { className: 'gf-grain' }),
        h(TopBar, { state, tr, controller }),
        h('div', { className: 'gf-main' },
          state.view === 'stage' ? h(StageView, { state, tr, controller }) : null,
          state.view === 'lyrics' ? h(LyricsView, { state, tr, controller, key: 'lyrics' }) : null,
          state.view === 'search' ? h(SearchView, { state, tr, controller, key: 'search' }) : null,
          state.view === 'style' ? h(StyleView, { state, tr, controller, key: 'style' }) : null),
        h(PlayerBar, { state, tr, controller }),
        h(Toast, { state, tr })))
    }

    function PanelIcon({ size = 18, active, store }) {
      if (store == null) {
        return h('span', { className: 'gf-panel-glyph' + (active ? ' is-active' : ''), 'aria-hidden': true },
          h(IconNote, { size: size || 18 }))
      }
      return h(PanelIconLive, { size, active, store })
    }

    function PanelIconLive({ size = 18, active, store }) {
      const state = usePlayer(store)
      return h('span', { className: 'gf-panel-glyph' + (active ? ' is-active' : ''), 'aria-hidden': true },
        h(IconNote, { size: size || 18 }),
        state.playing ? h('i', { className: 'gf-panel-live' }) : null)
    }

    function PlayerPage({ t, store, controller }) {
      const state = usePlayer(store)
      const tr = React.useMemo(() => makeT(t), [t])

      React.useEffect(() => {
        const onKeyDown = (event) => {
          const target = event.target
          const tag = target != null && target.tagName ? String(target.tagName).toLowerCase() : ''
          if (target != null && (target.isContentEditable || tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' || tag === 'a')) return
          if (event.code === 'Space') {
            event.preventDefault()
            controller.toggle()
          } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            controller.seekBy(5)
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            controller.seekBy(-5)
          }
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
      }, [controller])

      const settings = state.settings
      const preset = PRESETS[settings.preset] || PRESETS.xuan
      const bgMode = settings.bgMode || 'auto'
      const auto = state.autoBg
      const background = bgMode === 'auto' ? (auto != null ? auto.background : preset.background)
        : bgMode === 'image' && !settings.bgImage ? PRESETS.xuan.background
          : preset.background
      const accent = bgMode === 'auto' && auto != null && auto.accent ? auto.accent : '#c45445'
      const light = bgMode === 'preset' && !preset.dark
      const showImage = bgMode === 'image' && settings.bgImage
      const style = {
        '--gf-bg': background,
        '--gf-accent': accent,
        '--gf-text': settings.color,
        '--gf-lyric-font': fontStack(settings),
        '--gf-size': settings.size + 'px',
        '--gf-align': settings.align,
        '--gf-line-gap': String(settings.lineGap),
        '--gf-dim': String(settings.bgDim),
        '--gf-bg-image': showImage ? 'url("' + settings.bgImage + '")' : 'none',
        '--gf-shadow': settings.shadow ? '0 3px 22px rgba(0,0,0,0.56)' : 'none',
      }
      const rootClass = 'gf-root gf-page' + (light ? ' gf-light' : '') + (settings.vertical ? ' gf-vertical' : '')
      return h('div', { className: rootClass, style },
        h('div', { className: 'gf-art' }),
        h('div', { className: 'gf-art-image' }),
        h('div', { className: 'gf-art-veil' }),
        h('div', { className: 'gf-glow' }),
        h(InkScene),
        h(Particles),
        h('div', { className: 'gf-grain' }),
        h(TopBar, { state, tr, controller, page: true }),
        h('div', { className: 'gf-main' },
          state.view === 'stage' ? h(StageView, { state, tr, controller }) : null,
          state.view === 'lyrics' ? h(LyricsView, { state, tr, controller, key: 'lyrics' }) : null,
          state.view === 'search' ? h(SearchView, { state, tr, controller, key: 'search' }) : null,
          state.view === 'favorites' ? h(FavoritesView, { state, tr, controller, key: 'favorites' }) : null,
          state.view === 'style' ? h(StyleView, { state, tr, controller, key: 'style' }) : null),
        h(PlayerBar, { state, tr, controller }),
        h(Toast, { state, tr }))
    }

    function TopBar({ state, tr, controller, page }) {
      const views = [
        { id: 'stage', label: tr('nav.stage') },
        { id: 'lyrics', label: tr('nav.lyrics') },
        { id: 'search', label: tr('nav.search') },
        { id: 'favorites', label: tr('nav.favorites') },
        { id: 'style', label: tr('nav.style') },
      ]
      return h('header', { className: 'gf-top' + (page ? ' is-page' : '') },
        h('div', { className: 'gf-brand' },
          h('span', { className: 'gf-brand-seal', 'aria-hidden': true }, '笺'),
          h('span', { className: 'gf-brand-copy' },
            h('span', { className: 'gf-brand-name' }, tr('brand.name')),
            h('span', { className: 'gf-brand-sub' }, tr('brand.sub')))),
        h('nav', { className: 'gf-nav', 'aria-label': tr('brand.sub') },
          views.map((view) => h('button', {
            key: view.id,
            type: 'button',
            'aria-pressed': state.view === view.id ? 'true' : 'false',
            className: state.view === view.id ? 'is-active' : '',
            title: view.label,
            onClick: () => controller.setView(view.id),
          }, view.label))),
        page ? null : h('button', {
          type: 'button',
          className: 'gf-icon-btn gf-close',
          title: tr('close'),
          'aria-label': tr('close'),
          onClick: () => controller.close(),
        }, h(IconClose, { size: 16 })))
    }

    function LyricRoll({ lines, activeIndex, onLine, tr, settings, timing }) {
      const row = typeof window !== 'undefined' && window.innerHeight < 760 ? 92 : 128
      const active = Math.max(0, Math.min(activeIndex, Math.max(0, lines.length - 1)))
      const offset = active * row + row / 2
      return h('div', { className: 'gf-roll', role: 'group', 'aria-label': tr('lyrics.timed') },
        h('div', {
          className: 'gf-roll-track',
          style: { transform: 'translateY(' + (-offset) + 'px)' },
        },
        lines.map((line, index) => h('button', {
          key: index + '-' + line.time,
          type: 'button',
          className: 'gf-roll-line'
            + (index === active ? ' is-active' : '')
            + (Math.abs(index - active) <= 2 ? ' is-near' : ''),
          style: { height: row + 'px' },
          title: line.text,
          'aria-label': line.text,
          onClick: () => onLine(index),
        }, h('span', { className: 'gf-roll-text' },
          index === active && settings != null
            ? renderChars(line.text, settings, 'roll-' + active, timing)
            : (line.text || '·'))))))
    }

    function StageView({ state, tr, controller }) {
      const settings = state.settings
      const current = state.current
      const lyrics = state.lyrics
      const fileRef = React.useRef(null)
      const importRef = React.useRef(null)
      const isDemo = current != null && current.id === DEFAULT_TRACK.id
      const isFavorite = (state.favorites || []).some((item) => item.id === current.id)
      const activeIndex = lyrics.timed
        ? findActiveLine(lyrics.lines, state.time + state.offset)
        : Math.min(Math.max(0, state.focusIndex), Math.max(0, lyrics.lines.length - 1))
      const active = lyrics.lines[activeIndex]
      const previous = activeIndex > 0 ? lyrics.lines[activeIndex - 1] : null
      const nextLine = activeIndex >= 0 && activeIndex < lyrics.lines.length - 1 ? lyrics.lines[activeIndex + 1] : null
      const sourceLabel = isDemo ? tr('stage.demoBadge')
        : current.source === 'local' ? tr('stage.source.local')
          : current.source === 'apple' ? tr('stage.preview') : tr('stage.source.online')
      const hint = lyrics.timed
        ? (state.lyricsSource === 'converted'
          ? tr('stage.estimatedHint', { offset: (state.offset > 0 ? '+' : '') + state.offset.toFixed(1) })
          : tr('stage.lrcHint', { offset: (state.offset > 0 ? '+' : '') + state.offset.toFixed(1) }))
        : tr('stage.plainHint')
      const clickLine = (index) => () => controller.setFocusIndex(index)
      const chooseFile = () => { if (fileRef.current != null) fileRef.current.click() }
      return h('div', { className: 'gf-view gf-stage' + (settings.vertical ? ' is-vertical' : '') },
        h('div', { className: 'gf-stage-head' },
          h('div', { className: 'gf-title-block' },
            h('h1', { className: 'gf-title', title: current.title }, current.title || tr('track.untitled')),
            h('div', { className: 'gf-artist', title: current.album || '' },
              h('span', null, current.artist || '—'),
              current.album ? h('span', { className: 'gf-dot' }, '·') : null,
              current.album ? h('span', { className: 'gf-album' }, current.album) : null),
            h('div', { className: 'gf-badges' },
              h('span', { className: 'gf-badge' + (isDemo ? ' is-demo' : '') }, sourceLabel),
              h('span', { className: 'gf-badge is-quiet' }, lyrics.timed
                ? (state.lyricsSource === 'converted' ? tr('lyrics.estimated') : tr('lyrics.timed'))
                : tr('lyrics.plain')),
              state.lyricsLoading ? h('span', { className: 'gf-badge is-busy' }, h(IconSpinner, { size: 10 }), tr('lyrics.fetching'))
                : state.lyricsLookup === 'missing' ? h('span', { className: 'gf-badge is-quiet' }, tr('lyrics.onlineMissingShort'))
                  : state.lyricsCredit ? h('span', { className: 'gf-badge is-quiet' }, tr('lyrics.credit', { source: state.lyricsCredit }))
                    : null,
              lyrics.timed && current.source !== 'local'
                ? h('span', { className: 'gf-badge is-warn' }, tr('stage.previewSyncBadge'))
                : null)),
          h(StampArt, { artwork: current.artwork, seal: tr('brand.seal') })),
        lyrics.lines.length === 0
          ? h('div', { className: 'gf-lyric-empty' },
            h('span', { className: 'gf-empty-mark' }, '词'),
            h('p', { className: 'gf-empty-title' }, tr('stage.empty')),
            h('p', { className: 'gf-empty-hint' }, tr('stage.emptyHint')),
            h('div', { className: 'gf-empty-actions' },
              h('button', { type: 'button', className: 'gf-pill-btn', onClick: () => controller.setView('lyrics') }, tr('stage.write')),
              h('button', { type: 'button', className: 'gf-pill-btn is-accent', onClick: chooseFile }, h(IconUpload, { size: 14 }), tr('stage.upload'))))
          : h('div', { className: 'gf-lyrics-stage' },
            lyrics.timed && !settings.vertical
              ? h(LyricRoll, {
                lines: lyrics.lines,
                activeIndex,
                tr,
                settings,
                timing: lineTiming(lyrics.lines, activeIndex, state),
                onLine: (index) => controller.setFocusIndex(index),
              })
              : h(React.Fragment, null,
                h(VerseLine, {
                  text: previous ? previous.text : '',
                  className: 'gf-ghost gf-ghost-top',
                  onClick: clickLine(activeIndex - 1),
                  title: tr('stage.prevLine'),
                  keyId: 'prev-' + activeIndex,
                }),
                h('div', { className: 'gf-lyric-big-wrap' },
                  h('div', {
                    className: 'gf-lyric-big',
                    key: 'active-' + activeIndex + '-' + (current ? current.id : ''),
                    style: { textAlign: settings.align },
                    'aria-label': active != null ? active.text : '',
                  }, active != null ? renderChars(active.text, settings, 'stage-' + activeIndex, lineTiming(lyrics.lines, activeIndex, state)) : '')),
                h(VerseLine, {
                  text: nextLine ? nextLine.text : '',
                  className: 'gf-ghost gf-ghost-bottom',
                  onClick: clickLine(activeIndex + 1),
                  title: tr('stage.nextLine'),
                  keyId: 'next-' + activeIndex,
                })),
            h('button', {
              type: 'button',
              className: 'gf-word-chip',
              title: tr('stage.lyrics'),
              'aria-label': tr('stage.lyrics'),
              onClick: () => controller.setView('lyrics'),
            }, tr('nav.lyrics')),
            h('div', { className: 'gf-stage-hint' }, hint,
              !lyrics.timed && lyrics.raw === DEFAULT_LYRICS ? h('span', { className: 'gf-hint-dot' }, tr('stage.demoNote')) : null)),
        h('div', { className: 'gf-stage-actions' },
          h('button', { type: 'button', className: 'gf-text-btn gf-upload-cta', onClick: chooseFile }, h(IconUpload, { size: 15 }), tr('stage.upload')),
          h('button', { type: 'button', className: 'gf-text-btn', onClick: () => importRef.current != null && importRef.current.click() }, h(IconBook, { size: 15 }), tr('stage.import')),
          h('button', { type: 'button', className: 'gf-text-btn' + (isFavorite ? ' is-fav' : ''), onClick: () => controller.toggleFavorite(current) }, h(IconStar, { size: 15, filled: isFavorite }), isFavorite ? tr('favorite.remove') : tr('favorite.add')),
          h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.setView('lyrics') }, h(IconBook, { size: 15 }), tr('nav.lyrics')),
          h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.setView('search') }, h(IconSearch, { size: 15 }), tr('nav.search')),
          h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.setView('style') }, h(IconSliders, { size: 15 }), tr('nav.style')),
          h('input', {
            ref: importRef,
            type: 'file',
            multiple: true,
            accept: 'audio/*,.lrc,.txt,.lyric',
            className: 'gf-hidden',
            onChange: (event) => {
              controller.importFiles(event.target.files)
              event.target.value = ''
            },
          }),
          h('input', {
            ref: fileRef,
            type: 'file',
            accept: 'audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.opus,.wma,.webm',
            className: 'gf-hidden',
            onChange: (event) => {
              const file = event.target.files != null ? event.target.files[0] : null
              if (file != null) controller.loadLocalFile(file)
              event.target.value = ''
            },
          })))
    }

    function formatLrcTime(value) {
      const total = Math.max(0, Math.round((Number(value) || 0) * 100))
      const centis = total % 100
      const seconds = Math.floor(total / 100) % 60
      const minutes = Math.floor(total / 6000)
      return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0') + '.' + String(centis).padStart(2, '0')
    }

    function formatSyncClock(value) {
      const total = Math.max(0, Math.floor(Number(value) || 0))
      return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0')
    }

    function LrcSyncEditor({ state, tr, controller, onClose }) {
      const audio = controller.getAudio()
      const parsed = React.useMemo(() => parseLyrics(String(state.draft || '')), [state.draft])
      const lines = parsed.lines
      const [times, setTimes] = React.useState(() => lines.map((line) => line.time != null ? Number(line.time) : -1))
      const [selected, setSelected] = React.useState(0)
      const [time, setTime] = React.useState(Number(audio.currentTime) || 0)
      const [duration, setDuration] = React.useState(() => {
        const value = Number(audio.duration)
        return Number.isFinite(value) && value > 0 ? value : Number(state.current.fullDuration || state.current.duration || state.duration || 0)
      })
      const [playing, setPlaying] = React.useState(!audio.paused)
      const [peaks, setPeaks] = React.useState(null)
      const [waveStatus, setWaveStatus] = React.useState('idle')
      const canvasRef = React.useRef(null)
      const activeRef = React.useRef(null)
      const historyRef = React.useRef([])
      const hasSource = Boolean(audio.currentSrc || audio.src || state.current.src)

      React.useEffect(() => {
        const update = () => {
          const current = Number(audio.currentTime)
          if (Number.isFinite(current)) setTime(current)
          const total = Number(audio.duration)
          if (Number.isFinite(total) && total > 0) setDuration(total)
        }
        const onPlay = () => setPlaying(true)
        const onPause = () => setPlaying(false)
        update()
        audio.addEventListener('timeupdate', update)
        audio.addEventListener('seeked', update)
        audio.addEventListener('loadedmetadata', update)
        audio.addEventListener('play', onPlay)
        audio.addEventListener('pause', onPause)
        const timer = setInterval(() => {
          if (!audio.paused) update()
        }, 90)
        return () => {
          clearInterval(timer)
          audio.removeEventListener('timeupdate', update)
          audio.removeEventListener('seeked', update)
          audio.removeEventListener('loadedmetadata', update)
          audio.removeEventListener('play', onPlay)
          audio.removeEventListener('pause', onPause)
        }
      }, [audio])

      React.useEffect(() => {
        setTimes(lines.map((line) => line.time != null ? Number(line.time) : -1))
        setSelected(0)
      }, [state.current.id])

      React.useEffect(() => {
        if (selected >= lines.length) setSelected(Math.max(0, lines.length - 1))
      }, [lines.length, selected])

      React.useEffect(() => {
        if (activeRef.current != null) activeRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }, [selected])

      React.useEffect(() => {
        let cancelled = false
        const source = audio.currentSrc || audio.src || state.current.src
        if (!source) {
          setWaveStatus('none')
          setPeaks(null)
          return undefined
        }
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        if (AudioContextClass == null) {
          setWaveStatus('unavailable')
          return undefined
        }
        setWaveStatus('loading')
        setPeaks(null)
        const context = new AudioContextClass()
        fetch(source)
          .then((response) => {
            if (!response.ok) throw new Error('waveform fetch failed')
            return response.arrayBuffer()
          })
          .then((buffer) => context.decodeAudioData(buffer))
          .then((decoded) => {
            if (cancelled) return
            const data = decoded.getChannelData(0)
            const count = 220
            const step = Math.max(1, Math.floor(data.length / count))
            const next = []
            for (let index = 0; index < count; index++) {
              let peak = 0
              const start = index * step
              const end = Math.min(data.length, start + step)
              for (let cursor = start; cursor < end; cursor += 4) peak = Math.max(peak, Math.abs(data[cursor]))
              next.push(peak)
            }
            setPeaks(next)
            setWaveStatus('ready')
          })
          .catch(() => {
            if (!cancelled) setWaveStatus('unavailable')
          })
          .finally(() => {
            try { context.close() } catch (_) { /* Context may already be closed. */ }
          })
        return () => { cancelled = true }
      }, [state.current.id, audio])

      React.useEffect(() => {
        const canvas = canvasRef.current
        if (canvas == null) return undefined
        const draw = () => {
          const rect = canvas.getBoundingClientRect()
          const width = Math.max(1, rect.width)
          const height = Math.max(1, rect.height)
          const dpr = window.devicePixelRatio || 1
          canvas.width = Math.round(width * dpr)
          canvas.height = Math.round(height * dpr)
          const context = canvas.getContext('2d')
          if (context == null) return
          context.setTransform(dpr, 0, 0, dpr, 0, 0)
          context.clearRect(0, 0, width, height)
          const middle = height / 2
          context.strokeStyle = 'rgba(231, 201, 143, 0.2)'
          context.lineWidth = 1
          context.beginPath()
          context.moveTo(0, middle + 0.5)
          context.lineTo(width, middle + 0.5)
          context.stroke()
          if (peaks != null) {
            const gap = 2
            const bar = Math.max(1, width / peaks.length - gap)
            for (let index = 0; index < peaks.length; index++) {
              const value = Math.max(0.04, Math.min(1, peaks[index] * 3.2))
              const barHeight = Math.max(2, value * (height - 14))
              const x = index * (width / peaks.length)
              const played = duration > 0 && (index / peaks.length) <= (time / duration)
              context.fillStyle = played ? 'rgba(231, 201, 143, 0.9)' : 'rgba(231, 201, 143, 0.3)'
              context.fillRect(x, middle - barHeight / 2, bar, barHeight)
            }
          }
          if (duration > 0) {
            const progress = Math.max(0, Math.min(1, time / duration))
            context.fillStyle = 'rgba(196, 84, 69, 0.9)'
            context.fillRect(progress * width, 0, 1, height)
          }
        }
        draw()
        window.addEventListener('resize', draw)
        return () => window.removeEventListener('resize', draw)
      }, [peaks, time, duration])

      const record = () => {
        historyRef.current.push({ times: times.slice(), selected })
      }
      const seekTo = (value) => {
        const next = Math.max(0, Math.min(duration || Number.MAX_SAFE_INTEGER, Number(value) || 0))
        audio.currentTime = next
        setTime(next)
      }
      const handleCanvasClick = (event) => {
        if (!(duration > 0)) return
        const rect = event.currentTarget.getBoundingClientRect()
        seekTo(((event.clientX - rect.left) / Math.max(1, rect.width)) * duration)
      }
      const togglePlayback = () => {
        if (audio.paused) {
          const attempt = audio.play()
          if (attempt != null && typeof attempt.catch === 'function') attempt.catch(() => {})
        } else {
          audio.pause()
        }
      }
      const tap = () => {
        if (lines.length === 0) return
        record()
        const current = Math.max(0, Number(audio.currentTime) || 0)
        setTimes((previous) => {
          const next = previous.slice()
          next[selected] = Number(current.toFixed(2))
          return next
        })
        setSelected(Math.min(lines.length - 1, selected + 1))
        if (audio.paused && hasSource) {
          const attempt = audio.play()
          if (attempt != null && typeof attempt.catch === 'function') attempt.catch(() => {})
        }
      }
      const undo = () => {
        const previous = historyRef.current.pop()
        if (previous == null) return
        setTimes(previous.times)
        setSelected(previous.selected)
        if (previous.times[previous.selected] >= 0) seekTo(previous.times[previous.selected])
      }
      const nudge = (delta) => {
        if (times[selected] == null || times[selected] < 0) return
        record()
        setTimes((previous) => {
          const next = previous.slice()
          next[selected] = Math.max(0, Number((next[selected] + delta).toFixed(2)))
          return next
        })
        const value = Math.max(0, (times[selected] || 0) + delta)
        seekTo(value)
      }
      const chooseLine = (index) => {
        setSelected(index)
        if (times[index] >= 0) seekTo(times[index])
      }
      const save = () => {
        if (lines.length === 0) return
        const text = lines.map((line, index) => {
          const value = times[index] >= 0 ? times[index] : 0
          return '[' + formatLrcTime(value) + ']' + line.text
        }).join('\n')
        controller.applyLyrics(text, { source: 'user' })
        onClose()
      }

      React.useEffect(() => {
        const handler = (event) => {
          const tag = event.target && event.target.tagName
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
          if (event.code === 'Space') {
            event.preventDefault()
            if (event.shiftKey) undo()
            else tap()
          } else if (event.key === 'Backspace') {
            event.preventDefault()
            undo()
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            nudge(-0.1)
          } else if (event.key === 'ArrowRight') {
            event.preventDefault()
            nudge(0.1)
          } else if (event.key === 'Enter') {
            event.preventDefault()
            setSelected((value) => Math.min(lines.length - 1, value + 1))
          }
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
      }, [selected, times, lines.length, duration])

      return h('div', {
        className: 'gf-sync-overlay',
        role: 'dialog',
        'aria-modal': 'true',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onClose() },
      },
        h('div', { className: 'gf-sync-card' },
          h('div', { className: 'gf-sync-head' },
            h('div', null,
              h('h2', { className: 'gf-sync-title' }, tr('sync.title')),
              h('p', { className: 'gf-sync-sub' }, tr('sync.subtitle'))),
            h('button', { type: 'button', className: 'gf-icon-btn', onClick: onClose, 'aria-label': tr('sync.close') }, h(IconClose, { size: 18 }))),
          h('div', { className: 'gf-sync-body' },
            h('div', { className: 'gf-sync-wave-block' },
              h('canvas', {
                ref: canvasRef,
                className: 'gf-sync-wave',
                onClick: handleCanvasClick,
                role: 'img',
                'aria-label': tr('sync.waveAria'),
              }),
              h('div', { className: 'gf-sync-wave-meta' },
                h('span', { className: 'gf-sync-clock' }, formatSyncClock(time), ' / ', formatSyncClock(duration)),
                h('button', { type: 'button', className: 'gf-text-btn', onClick: togglePlayback, disabled: !hasSource }, playing ? h(IconPause, { size: 15 }) : h(IconPlay, { size: 15 }), playing ? tr('sync.pause') : tr('sync.play')),
                h('span', { className: 'gf-sync-wave-note' }, waveStatus === 'loading' ? tr('sync.waveLoading')
                  : waveStatus === 'unavailable' ? tr('sync.waveUnavailable')
                    : waveStatus === 'none' ? tr('sync.needAudio') : tr('sync.waveReady')))),
            h('div', { className: 'gf-sync-lines', role: 'list' },
              lines.length === 0
                ? h('div', { className: 'gf-sync-empty' }, tr('sync.empty'))
                : lines.map((line, index) => h('button', {
                  key: 'sync-line-' + index,
                  ref: index === selected ? activeRef : null,
                  type: 'button',
                  role: 'listitem',
                  className: 'gf-sync-line' + (index === selected ? ' is-active' : ''),
                  onClick: () => chooseLine(index),
                },
                  h('span', { className: 'gf-sync-line-index' }, String(index + 1).padStart(2, '0')),
                  h('span', { className: 'gf-sync-line-time' }, times[index] >= 0 ? formatLrcTime(times[index]) : '--:--.--'),
                  h('span', { className: 'gf-sync-line-text' }, line.text))))),
          h('div', { className: 'gf-sync-foot' },
            h('p', { className: 'gf-sync-hint' }, tr('sync.hint')),
            h('div', { className: 'gf-sync-actions' },
              h('button', { type: 'button', className: 'gf-text-btn', onClick: undo, disabled: historyRef.current.length === 0 }, tr('sync.undo')),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => nudge(-0.1), disabled: times[selected] == null || times[selected] < 0 }, '−0.1s'),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => nudge(0.1), disabled: times[selected] == null || times[selected] < 0 }, '+0.1s'),
              h('button', { type: 'button', className: 'gf-sync-tap', onClick: tap, disabled: !hasSource || lines.length === 0 }, h(IconWave, { size: 18 }), tr('sync.tap')),
              h('button', { type: 'button', className: 'gf-primary-btn', onClick: save, disabled: lines.length === 0 }, h(IconCheck, { size: 15 }), tr('sync.save'))))))
    }

    function LyricsView({ state, tr, controller }) {
      const [drag, setDrag] = React.useState(false)
      const [syncOpen, setSyncOpen] = React.useState(false)
      const fileRef = React.useRef(null)
      const draft = state.draft
      const durationHint = Math.max(1, Math.round(Number(state.current.fullDuration) || Number(state.duration) || Number(state.current.duration) || 30))
      const [lrcDuration, setLrcDuration] = React.useState(durationHint)
      const lastTrack = React.useRef(state.current.id)
      const durationTouched = React.useRef(false)
      React.useEffect(() => {
        const changed = lastTrack.current !== state.current.id
        if (changed) {
          lastTrack.current = state.current.id
          durationTouched.current = false
        }
        if (changed || !durationTouched.current) setLrcDuration(durationHint)
      }, [state.current.id, durationHint])
      const apply = () => controller.applyLyrics(draft)
      const lookupText = state.lyricsLoading ? tr('lyrics.fetching')
        : state.lyricsLookup === 'missing' ? tr('lyrics.onlineMissing')
          : state.lyricsLookup === 'error' ? tr('lyrics.onlineErrorShort')
            : state.lyricsCredit ? tr('lyrics.credit', { source: state.lyricsCredit })
              : tr('lyrics.lookupIdle')
      const upload = async (file) => {
        if (file == null) return
        const name = file.name || ''
        if (!/\.(lrc|txt|lyric)$/i.test(name) && !/^text\//i.test(file.type || '')) {
          controller.notify('toast.lyricsFileError', null, 'error')
          return
        }
        try {
          const buffer = await file.arrayBuffer()
          let text
          try {
            text = new TextDecoder('utf-8', { fatal: true }).decode(buffer)
          } catch (_) {
            try {
              text = new TextDecoder('gbk').decode(buffer)
            } catch (_) {
              text = new TextDecoder('utf-8').decode(buffer)
            }
          }
          controller.applyLyrics(text)
          controller.notify('toast.lyricsFile', null, 'success')
        } catch (_) {
          controller.notify('toast.lyricsFileError', null, 'error')
        }
      }
      return h('div', { className: 'gf-view gf-panel-view' },
        h('div', { className: 'gf-view-head' },
          h('div', null,
            h('h2', { className: 'gf-view-title' }, tr('lyrics.title')),
            h('p', { className: 'gf-view-sub' }, tr('lyrics.subtitle'))),
          h('span', { className: 'gf-badge' }, state.lyrics.timed
            ? (state.lyricsSource === 'converted' ? tr('lyrics.estimated') : tr('lyrics.timed'))
            : tr('lyrics.plain'))),
        h('div', { className: 'gf-scroll' },
          h('div', { className: 'gf-lyric-tools' },
            h('div', { className: 'gf-tool-row' },
              h('button', {
                type: 'button',
                className: 'gf-primary-btn',
                disabled: state.lyricsLoading,
                onClick: () => {
                  if ((state.lyricsSource === 'user' || state.lyricsSource === 'converted')
                    && state.draft.trim() !== '' && !window.confirm(tr('lyrics.confirmOverwrite'))) return
                  controller.fetchOnlineLyrics(state.current, { manual: true, force: true })
                },
              }, state.lyricsLoading ? h(IconSpinner, { size: 14 }) : h(IconSearch, { size: 14 }), tr('lyrics.fetchOnline')),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.convertToLrc(lrcDuration) }, h(IconNote, { size: 15 }), tr('lyrics.convert')),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => setSyncOpen(true) }, h(IconWave, { size: 15 }), tr('sync.open')),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.copyAssistantPrompt() }, h(IconStar, { size: 14 }), tr('lyrics.askAssistant'))),
            h('div', { className: 'gf-tool-row is-between' },
              h('label', { className: 'gf-duration-field' },
                h('span', null, tr('lyrics.duration')),
                h('input', {
                  type: 'number',
                  min: 1,
                  max: 1800,
                  value: lrcDuration,
                  'aria-label': tr('lyrics.duration'),
                  onChange: (event) => {
                    durationTouched.current = true
                    setLrcDuration(Math.max(1, Math.min(1800, Number(event.target.value) || 1)))
                  },
                }),
                h('span', null, 's')),
              h('span', { className: 'gf-field-note' }, lookupText)),
            h('p', { className: 'gf-tool-note' }, tr('lyrics.toolsHint')),
            h('p', { className: 'gf-tool-note' }, tr('lyrics.assistantHint')),
            h('div', { className: 'gf-option-row' },
              h('span', null, tr('lyrics.autoOnline')),
              h(ModalToggle, {
                checked: state.settings.autoOnlineLyrics !== false,
                onChange: (value) => controller.updateSettings({ autoOnlineLyrics: value }),
                label: tr('lyrics.autoOnline'),
              }))),
          h('div', { className: 'gf-field-block' },
            h('div', { className: 'gf-field-label' },
              h('span', null, tr('lyrics.titleField'), ' / ', tr('lyrics.artistField')),
              h('span', { className: 'gf-field-note' }, tr('lyrics.plain'))),
            h('div', { className: 'gf-two-fields' },
              h('label', { className: 'gf-labeled-input' },
                h('span', null, tr('lyrics.titleField')),
                h('input', {
                  value: state.current.title,
                  onChange: (event) => controller.updateMeta({ title: event.target.value }),
                  placeholder: tr('lyrics.titleField'),
                })),
              h('label', { className: 'gf-labeled-input' },
                h('span', null, tr('lyrics.artistField')),
                h('input', {
                  value: state.current.artist,
                  onChange: (event) => controller.updateMeta({ artist: event.target.value }),
                  placeholder: tr('lyrics.artistField'),
                })))),
          h('div', { className: 'gf-field-block' },
            h('textarea', {
              className: 'gf-lyric-input' + (drag ? ' is-drag' : ''),
              value: draft,
              spellCheck: false,
              placeholder: tr('lyrics.placeholder'),
              onChange: (event) => controller.setDraft(event.target.value),
              onDragOver: (event) => { event.preventDefault(); setDrag(true) },
              onDragLeave: () => setDrag(false),
              onDrop: (event) => {
                event.preventDefault()
                setDrag(false)
                const file = event.dataTransfer.files != null ? event.dataTransfer.files[0] : null
                if (file != null) upload(file)
              },
            }),
            h('div', { className: 'gf-inline-actions' },
              h('button', { type: 'button', className: 'gf-primary-btn', onClick: apply }, h(IconCheck, { size: 14 }), tr('lyrics.apply')),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => fileRef.current != null && fileRef.current.click() }, h(IconUpload, { size: 15 }), tr('lyrics.upload')),
              h('button', { type: 'button', className: 'gf-text-btn is-danger', onClick: () => controller.clearLyrics() }, h(IconTrash, { size: 15 }), tr('lyrics.clear')),
              h('input', {
                ref: fileRef,
                type: 'file',
                accept: '.lrc,.txt,.lyric,text/plain',
                className: 'gf-hidden',
                onChange: (event) => {
                  const file = event.target.files != null ? event.target.files[0] : null
                  if (file != null) upload(file)
                  event.target.value = ''
                },
              }))),
          state.lyrics.timed ? h('div', { className: 'gf-field-block' },
            h('div', { className: 'gf-field-label' },
              h('span', null, tr('lyrics.offset')),
              h('span', { className: 'gf-field-note' }, (state.offset > 0 ? '+' : '') + state.offset.toFixed(1) + 's')),
            h('input', {
              className: 'gf-range',
              type: 'range',
              min: -10,
              max: 10,
              step: 0.1,
              value: state.offset,
              'aria-label': tr('lyrics.offset'),
              onChange: (event) => controller.setOffset(Number(event.target.value)),
              style: { '--gf-pct': ((state.offset + 10) / 20 * 100) + '%' },
            }),
            h('p', { className: 'gf-field-note' }, tr('lyrics.offsetHint'))) : null,
          h('div', { className: 'gf-field-block' },
            h('div', { className: 'gf-field-label' }, h('span', null, tr('lyrics.trackInfo'))),
            h('div', { className: 'gf-two-fields' },
              h('label', { className: 'gf-labeled-input' },
                h('span', null, tr('lyrics.albumField')),
                h('input', {
                  value: state.current.album || '',
                  onChange: (event) => controller.updateMeta({ album: event.target.value }),
                  placeholder: tr('lyrics.albumField'),
                }))))),
        syncOpen ? h(LrcSyncEditor, { state, tr, controller, onClose: () => setSyncOpen(false) }) : null)
    }

    function SearchView({ state, tr, controller }) {
      const [query, setQuery] = React.useState(state.search.query || '')
      const searching = state.search.status === 'loading'
      const resultQuery = state.search.query || query || state.current.title
      const submit = (event) => {
        event.preventDefault()
        controller.searchTracks(query)
      }
      const chips = ['古风', '牵丝戏', '银临', '赤伶', '琵琶', '悟空']
      const externalLinks = [
        { label: tr('search.netease'), href: 'https://music.163.com/#/search/m/?s=' + encodeURIComponent(resultQuery) + '&type=1' },
        { label: tr('search.qq'), href: 'https://y.qq.com/n/ryqq/search?w=' + encodeURIComponent(resultQuery) + '&t=song&remoteplace=txt.yqq.top' },
        { label: tr('search.apple'), href: 'https://music.apple.com/us/search?term=' + encodeURIComponent(resultQuery) },
      ]
      return h('div', { className: 'gf-view gf-panel-view' },
        h('div', { className: 'gf-view-head' },
          h('div', null,
            h('h2', { className: 'gf-view-title' }, tr('search.title')),
            h('p', { className: 'gf-view-sub' }, tr('search.subtitle')))),
        h('form', { className: 'gf-search-form', onSubmit: submit },
          h('span', { className: 'gf-search-icon' }, h(IconSearch, { size: 17 })),
          h('input', {
            value: query,
            onChange: (event) => setQuery(event.target.value),
            placeholder: tr('search.placeholder'),
            'aria-label': tr('search.placeholder'),
            autoComplete: 'off',
          }),
          h('button', { type: 'submit', className: 'gf-primary-btn', disabled: searching },
            searching ? h(IconSpinner, { size: 15 }) : h(IconSearch, { size: 15 }),
            tr('search.button'))),
        h('div', { className: 'gf-chips' },
          h('span', { className: 'gf-chips-label' }, tr('search.try')),
          chips.map((chip) => h('button', {
            key: chip,
            type: 'button',
            className: 'gf-chip',
            onClick: () => { setQuery(chip); controller.searchTracks(chip) },
          }, chip))),
        h('div', { className: 'gf-scroll gf-search-scroll' },
          searching ? h('div', { className: 'gf-state' }, h(IconSpinner, { size: 22 }), h('p', null, tr('search.searching')))
            : state.search.status === 'error' ? h('div', { className: 'gf-state' },
              h('p', null, tr(state.search.error || 'search.error')),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.searchTracks(query) }, tr('search.retry')))
              : state.search.status === 'empty' ? h('div', { className: 'gf-state' }, h('p', null, tr('search.empty')))
                : state.search.results.length > 0 ? h('div', { className: 'gf-results', role: 'list' },
                  state.search.results.map((track) => {
                    const current = state.current != null && state.current.id === track.id
                    const favorite = (state.favorites || []).some((item) => item.id === track.id)
                    return h('div', { className: 'gf-result' + (current ? ' is-current' : ''), key: track.id, role: 'listitem' },
                      h('button', { type: 'button', className: 'gf-result-main', onClick: () => controller.playSearchResult(track), title: tr('search.preview') + ' · ' + track.title },
                        h('span', { className: 'gf-result-art-wrap' },
                          track.artwork ? h('img', { src: track.artwork, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }) : h('span', { className: 'gf-result-art-fallback' }, h(IconNote, { size: 18 })),
                          h('span', { className: 'gf-result-play' }, current && state.playing ? h(IconPause, { size: 13 }) : h(IconPlay, { size: 13 }))),
                        h('span', { className: 'gf-result-copy' },
                          h('span', { className: 'gf-result-title' }, track.title),
                          h('span', { className: 'gf-result-artist' }, track.artist + (track.album ? ' · ' + track.album : ''))),
                        h('span', { className: 'gf-result-meta' },
                          current ? h('span', { className: 'gf-live-dot' }, tr('search.current')) : null,
                          h('span', { className: 'gf-duration' }, formatClock(track.duration)))),
                      h('button', {
                        type: 'button',
                        className: 'gf-result-link' + (favorite ? ' is-fav' : ''),
                        title: favorite ? tr('favorite.remove') : tr('favorite.add'),
                        'aria-label': favorite ? tr('favorite.remove') : tr('favorite.add'),
                        onClick: () => controller.toggleFavorite(track),
                      }, h(IconStar, { size: 14, filled: favorite })),
                      track.appleUrl ? h('a', {
                        className: 'gf-result-link',
                        href: track.appleUrl,
                        target: '_blank',
                        rel: 'noopener noreferrer',
                        title: tr('search.apple'),
                        onClick: (event) => event.stopPropagation(),
                      }, h(IconExternal, { size: 13 })) : null)
                  }))
                : h('div', { className: 'gf-state is-intro' },
                  h('span', { className: 'gf-state-mark' }, '音'),
                  h('p', null, tr('search.intro')),
                  h('p', { className: 'gf-state-hint' }, tr('search.introHint')))),
        h('div', { className: 'gf-external' },
          h('span', { className: 'gf-external-label' }, tr('search.external')),
          h('div', { className: 'gf-external-links' },
            externalLinks.map((link) => h('a', {
              key: link.label,
              href: link.href,
              target: '_blank',
              rel: 'noopener noreferrer',
            }, link.label, h(IconExternal, { size: 11 })))),
          h('p', { className: 'gf-disclaimer' }, tr('search.disclaimer')),
          h('p', { className: 'gf-disclaimer' }, tr('search.regionNote'))))
    }

    function FavoritesView({ state, tr, controller }) {
      const favorites = Array.isArray(state.favorites) ? state.favorites : []
      const library = Array.isArray(state.library) ? state.library : []
      const libraryRows = h('div', { className: 'gf-results', role: 'list' },
        library.map((track) => {
          const current = state.current != null && state.current.libraryId === track.id
          return h('div', { className: 'gf-result' + (current ? ' is-current' : ''), key: track.id, role: 'listitem' },
            h('button', { type: 'button', className: 'gf-result-main', onClick: () => controller.playSavedTrack(track), title: track.title },
              h('span', { className: 'gf-result-art-wrap' },
                h('span', { className: 'gf-result-art-fallback' }, h(IconNote, { size: 18 })),
                h('span', { className: 'gf-result-play' }, current && state.playing ? h(IconPause, { size: 13 }) : h(IconPlay, { size: 13 }))),
              h('span', { className: 'gf-result-copy' },
                h('span', { className: 'gf-result-title' }, track.title),
                h('span', { className: 'gf-result-artist' }, [track.artist, track.album, track.lrcText && track.lrcText.trim() !== '' ? tr('library.withLrc') : tr('library.noLrc')].filter(Boolean).join(' · '))),
              h('span', { className: 'gf-result-meta' },
                h('span', { className: 'gf-duration' }, Number(track.duration) > 0 ? formatClock(track.duration) : tr('library.saved')))),
            h('button', {
              type: 'button',
              className: 'gf-result-link is-danger',
              title: tr('library.remove'),
              'aria-label': tr('library.remove'),
              onClick: () => controller.removeSavedTrack(track.id),
            }, h(IconTrash, { size: 14 })))
        }))
      return h('div', { className: 'gf-view gf-panel-view' },
        h('div', { className: 'gf-view-head' },
          h('div', null,
            h('h2', { className: 'gf-view-title' }, tr('favorites.title')),
            h('p', { className: 'gf-view-sub' }, tr('favorites.subtitle'))),
          h('span', { className: 'gf-badge' }, String(favorites.length))),
        h('div', { className: 'gf-scroll' },
          favorites.length === 0
            ? h('div', { className: 'gf-state is-intro' },
              h('span', { className: 'gf-state-mark' }, '藏'),
              h('p', null, tr('favorites.empty')),
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.setView('search') }, h(IconSearch, { size: 15 }), tr('nav.search')))
            : h('div', { className: 'gf-results', role: 'list' },
              favorites.map((track) => {
                const current = state.current != null && state.current.id === track.id
                return h('div', { className: 'gf-result' + (current ? ' is-current' : ''), key: track.id, role: 'listitem' },
                  h('button', { type: 'button', className: 'gf-result-main', onClick: () => controller.playFavorite(track), title: track.src ? track.title : tr('favorites.needUpload') },
                    h('span', { className: 'gf-result-art-wrap' },
                      track.artwork ? h('img', { src: track.artwork, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer' }) : h('span', { className: 'gf-result-art-fallback' }, h(IconNote, { size: 18 })),
                      h('span', { className: 'gf-result-play' }, current && state.playing ? h(IconPause, { size: 13 }) : h(IconPlay, { size: 13 }))),
                    h('span', { className: 'gf-result-copy' },
                      h('span', { className: 'gf-result-title' }, track.title),
                      h('span', { className: 'gf-result-artist' }, [track.artist, track.album, !track.src && !track.libraryId ? tr('favorites.needUpload') : ''].filter(Boolean).join(' · '))),
                    h('span', { className: 'gf-result-meta' }, h('span', { className: 'gf-duration' }, track.src ? formatClock(track.duration) : track.libraryId ? tr('library.saved') : tr('favorites.localBadge')))),
                  h('button', {
                    type: 'button',
                    className: 'gf-result-link is-fav',
                    title: tr('favorite.remove'),
                    'aria-label': tr('favorite.remove'),
                    onClick: () => controller.toggleFavorite(track),
                  }, h(IconStar, { size: 14, filled: true })))
              })),
          h('section', { className: 'gf-library-section' },
            h('div', { className: 'gf-section-title' }, tr('library.title')),
            state.libraryLoading ? h('p', { className: 'gf-field-note' }, tr('library.loading'))
              : library.length === 0 ? h('p', { className: 'gf-field-note' }, tr('library.empty'))
                : libraryRows)))
    }

    function StyleView({ state, tr, controller }) {
      const settings = state.settings
      const bgRef = React.useRef(null)
      const fontRef = React.useRef(null)
      const firstLine = state.lyrics.lines.length > 0 ? state.lyrics.lines[0].text : tr('style.preview')
      const previewText = firstLine || tr('style.preview')
      const previewStyle = {
        fontFamily: fontStack(settings),
        fontSize: Math.min(settings.size, 30) + 'px',
        color: settings.color,
        textAlign: settings.align,
        lineHeight: settings.lineGap,
        textShadow: settings.shadow ? '0 2px 12px rgba(0,0,0,0.45)' : 'none',
        writingMode: settings.vertical ? 'vertical-rl' : 'horizontal-tb',
        textOrientation: 'upright',
      }
      const bgMode = settings.bgMode || 'auto'
      const selectPreset = (id) => controller.setPreset(id)
      const activeEffects = Array.isArray(settings.effects) ? settings.effects : []
      const fontChoices = FONTS.filter((font) => font.id !== 'custom' || state.customFontReady === true)
      const toggleEffect = (id) => {
        const next = activeEffects.indexOf(id) >= 0 ? activeEffects.filter((item) => item !== id) : [...activeEffects, id]
        controller.updateSettings({ effects: next })
      }
      const bgModes = [
        { id: 'auto', label: tr('style.bgAuto') },
        { id: 'preset', label: tr('style.bgFixed') },
        { id: 'image', label: tr('style.bgImage') },
      ]
      return h('div', { className: 'gf-view gf-panel-view' },
        h('div', { className: 'gf-view-head' },
          h('div', null,
            h('h2', { className: 'gf-view-title' }, tr('style.title')),
            h('p', { className: 'gf-view-sub' }, tr('style.subtitle')))),
        h('div', { className: 'gf-scroll' },
          h('section', { className: 'gf-section' },
            h('div', { className: 'gf-section-title' }, tr('style.background')),
            h('div', { className: 'gf-seg' },
              bgModes.map((mode) => h('button', {
                key: mode.id,
                type: 'button',
                className: bgMode === mode.id ? 'is-active' : '',
                'aria-pressed': bgMode === mode.id ? 'true' : 'false',
                onClick: () => controller.setBgMode(mode.id),
              }, mode.label))),
            bgMode === 'auto' ? h('div', { className: 'gf-auto-panel' },
              h('div', {
                className: 'gf-auto-preview',
                style: { background: state.autoBg != null ? state.autoBg.background : PRESETS.xuan.background },
                'aria-hidden': true,
              }),
              h('div', { className: 'gf-auto-copy' },
                h('span', { className: 'gf-field-label' }, tr('style.autoTitle')),
                h('span', { className: 'gf-field-note' }, tr('style.autoHint')),
                h('span', { className: 'gf-field-note' }, state.autoBg != null && state.autoBg.source === 'cover' ? tr('style.fromCover') : tr('style.fromSeed')),
                h('button', { type: 'button', className: 'gf-text-btn', onClick: () => controller.refreshAutoBackground() }, tr('style.autoRefresh'))))
              : null,
            bgMode === 'preset' ? h('div', { className: 'gf-swatches' },
              Object.keys(PRESETS).map((id) => h(BackgroundSwatch, {
                key: id,
                id,
                active: settings.preset === id,
                label: tr(PRESETS[id].label),
                onSelect: selectPreset,
              }))) : null,
            bgMode === 'image' ? h('div', { className: 'gf-inline-actions' },
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => bgRef.current != null && bgRef.current.click() }, h(IconImage, { size: 15 }), tr('style.uploadBg')),
              settings.bgImage ? h('button', { type: 'button', className: 'gf-text-btn is-danger', onClick: () => { controller.updateSettings({ bgImage: '' }); controller.setBgMode('auto') } }, h(IconTrash, { size: 15 }), tr('style.removeBg')) : null) : null,
            h('input', {
              ref: bgRef,
              type: 'file',
              accept: 'image/*',
              className: 'gf-hidden',
              onChange: (event) => {
                const file = event.target.files != null ? event.target.files[0] : null
                if (file != null) controller.uploadBackground(file)
                event.target.value = ''
              },
            }),
            h('label', { className: 'gf-range-row' },
              h('span', null, tr('style.dim')),
              h('input', {
                className: 'gf-range',
                type: 'range',
                min: 0,
                max: 0.8,
                step: 0.01,
                value: settings.bgDim,
                'aria-label': tr('style.dim'),
                onChange: (event) => controller.updateSettings({ bgDim: Number(event.target.value) }),
                style: { '--gf-pct': (settings.bgDim / 0.8 * 100) + '%' },
              }),
              h('span', { className: 'gf-range-value' }, Math.round(settings.bgDim * 100) + '%'))),
          h('section', { className: 'gf-section' },
            h('div', { className: 'gf-section-title' }, tr('style.font')),
            h('div', { className: 'gf-select-wrap' },
              h('select', {
                value: settings.fontId,
                'aria-label': tr('style.font'),
                onChange: (event) => controller.updateSettings({ fontId: event.target.value }),
              }, fontChoices.map((font) => h('option', { key: font.id, value: font.id }, tr(font.label)))),
              h(IconFont, { size: 15 })),
            h('div', { className: 'gf-inline-actions' },
              h('button', { type: 'button', className: 'gf-text-btn', onClick: () => fontRef.current != null && fontRef.current.click() }, h(IconUpload, { size: 15 }), tr('style.uploadFont')),
              h('span', { className: 'gf-field-note' }, tr('style.fontHint')),
              h('input', {
                ref: fontRef,
                type: 'file',
                accept: '.ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2',
                className: 'gf-hidden',
                onChange: (event) => {
                  const file = event.target.files != null ? event.target.files[0] : null
                  if (file != null) controller.uploadFont(file)
                  event.target.value = ''
                },
              })),
            h('div', { className: 'gf-font-preview' + (settings.vertical ? ' is-vertical' : ''), style: previewStyle, 'aria-label': previewText },
              renderChars(previewText, settings, 'preview-' + (Array.isArray(settings.effects) ? settings.effects.join('-') : '') + '-' + settings.effectSpeed)),
            h('label', { className: 'gf-range-row' },
              h('span', null, tr('style.size')),
              h('input', {
                className: 'gf-range',
                type: 'range',
                min: 28,
                max: 76,
                step: 1,
                value: settings.size,
                'aria-label': tr('style.size'),
                onChange: (event) => controller.updateSettings({ size: Number(event.target.value) }),
                style: { '--gf-pct': ((settings.size - 28) / 48 * 100) + '%' },
              }),
              h('span', { className: 'gf-range-value' }, settings.size + 'px'))),
          h('section', { className: 'gf-section' },
            h('div', { className: 'gf-section-title' }, tr('style.effects')),
            h('div', { className: 'gf-effect-grid' },
              EFFECTS.map((effect) => h('button', {
                key: effect.id,
                type: 'button',
                className: 'gf-effect-chip' + (activeEffects.indexOf(effect.id) >= 0 ? ' is-active' : ''),
                'aria-pressed': activeEffects.indexOf(effect.id) >= 0 ? 'true' : 'false',
                onClick: () => toggleEffect(effect.id),
              }, tr(effect.label)))),
            h('p', { className: 'gf-tool-note' }, tr('style.effectsHint')),
            h('div', { className: 'gf-option-row' },
              h('span', null, tr('style.charSync')),
              h(ModalToggle, {
                checked: settings.charSync !== false,
                onChange: (value) => controller.updateSettings({ charSync: value }),
                label: tr('style.charSync'),
              })),
            h('p', { className: 'gf-tool-note' }, tr('style.charSyncHint')),
            h('label', { className: 'gf-range-row' },
              h('span', null, tr('style.effectSpeed')),
              h('input', {
                className: 'gf-range',
                type: 'range',
                min: 0.4,
                max: 2.4,
                step: 0.1,
                value: settings.effectSpeed,
                'aria-label': tr('style.effectSpeed'),
                onChange: (event) => controller.updateSettings({ effectSpeed: Number(event.target.value) }),
                style: { '--gf-pct': ((settings.effectSpeed - 0.4) / 2 * 100) + '%' },
              }),
              h('span', { className: 'gf-range-value' }, settings.effectSpeed.toFixed(1) + '×')),
            h('label', { className: 'gf-range-row' },
              h('span', null, tr('style.effectStagger')),
              h('input', {
                className: 'gf-range',
                type: 'range',
                min: 0,
                max: 140,
                step: 5,
                value: settings.effectStagger,
                'aria-label': tr('style.effectStagger'),
                onChange: (event) => controller.updateSettings({ effectStagger: Number(event.target.value) }),
                style: { '--gf-pct': (settings.effectStagger / 140 * 100) + '%' },
              }),
              h('span', { className: 'gf-range-value' }, settings.effectStagger + 'ms')),
            h('label', { className: 'gf-range-row' },
              h('span', null, tr('style.effectIntensity')),
              h('input', {
                className: 'gf-range',
                type: 'range',
                min: 0.3,
                max: 2,
                step: 0.1,
                value: settings.effectIntensity,
                'aria-label': tr('style.effectIntensity'),
                onChange: (event) => controller.updateSettings({ effectIntensity: Number(event.target.value) }),
                style: { '--gf-pct': ((settings.effectIntensity - 0.3) / 1.7 * 100) + '%' },
              }),
              h('span', { className: 'gf-range-value' }, settings.effectIntensity.toFixed(1)))),
          h('section', { className: 'gf-section' },
            h('div', { className: 'gf-section-title' }, tr('style.color')),
            h('div', { className: 'gf-color-row' },
              h('input', {
                type: 'color',
                value: settings.color,
                'aria-label': tr('style.color'),
                onChange: (event) => controller.updateSettings({ color: event.target.value }),
              }),
              COLOR_SWATCHES.map((color) => h('button', {
                key: color,
                type: 'button',
                className: 'gf-color-dot' + (settings.color.toLowerCase() === color.toLowerCase() ? ' is-active' : ''),
                style: { background: color },
                'aria-label': color,
                'aria-pressed': settings.color.toLowerCase() === color.toLowerCase() ? 'true' : 'false',
                onClick: () => controller.updateSettings({ color }),
              })))),
          h('section', { className: 'gf-section' },
            h('div', { className: 'gf-section-title' }, tr('style.align')),
            h('div', { className: 'gf-seg' },
              ALIGNS.map((align) => h('button', {
                key: align,
                type: 'button',
                'aria-pressed': settings.align === align ? 'true' : 'false',
                className: settings.align === align ? 'is-active' : '',
                onClick: () => controller.updateSettings({ align }),
              }, tr('style.align.' + align)))),
            h('div', { className: 'gf-option-row' },
              h('span', null, tr('style.vertical')),
              h(ModalToggle, { checked: settings.vertical, onChange: (value) => controller.updateSettings({ vertical: value }), label: tr('style.vertical') })),
            h('div', { className: 'gf-option-row' },
              h('span', null, tr('style.shadow')),
              h(ModalToggle, { checked: settings.shadow, onChange: (value) => controller.updateSettings({ shadow: value }), label: tr('style.shadow') })),
            h('label', { className: 'gf-range-row' },
              h('span', null, tr('style.lineGap')),
              h('input', {
                className: 'gf-range',
                type: 'range',
                min: 1.1,
                max: 2.2,
                step: 0.05,
                value: settings.lineGap,
                'aria-label': tr('style.lineGap'),
                onChange: (event) => controller.updateSettings({ lineGap: Number(event.target.value) }),
                style: { '--gf-pct': ((settings.lineGap - 1.1) / 1.1 * 100) + '%' },
              }),
              h('span', { className: 'gf-range-value' }, settings.lineGap.toFixed(2))),
            h('button', { type: 'button', className: 'gf-text-btn is-danger gf-reset', onClick: () => controller.resetStyle() }, tr('style.reset')))))
    }

    function PlayerBar({ state, tr, controller }) {
      const duration = Number.isFinite(state.duration) && state.duration > 0
        ? state.duration
        : (state.current != null && Number(state.current.duration)) || 0
      const percent = duration > 0 ? Math.min(100, Math.max(0, state.time / duration * 100)) : 0
      const fileRef = React.useRef(null)
      const repeat = state.settings.repeat
      const current = state.current
      return h('footer', { className: 'gf-player' },
        h('div', { className: 'gf-progress-row' },
          h('span', { className: 'gf-time' }, formatTime(state.time)),
          h('input', {
            className: 'gf-range gf-progress',
            type: 'range',
            min: 0,
            max: duration || 0,
            step: 0.1,
            value: Math.min(state.time, duration || 0),
            'aria-label': tr('player.progress'),
            disabled: duration <= 0,
            onChange: (event) => controller.seek(Number(event.target.value)),
            style: { '--gf-pct': percent + '%' },
          }),
          h('span', { className: 'gf-time' }, formatTime(duration))),
        h('div', { className: 'gf-controls' },
          h('div', { className: 'gf-controls-side gf-controls-left' },
            h('button', {
              type: 'button',
              className: 'gf-icon-btn',
              title: tr('player.repeat.' + repeat),
              'aria-label': tr('player.repeat.' + repeat),
              onClick: () => controller.cycleRepeat(),
            }, repeat === 'one' ? h(IconRepeatOne, { size: 15 }) : h(IconRepeat, { size: 15 })),
            h('button', {
              type: 'button',
              className: 'gf-icon-btn',
              title: state.muted ? tr('player.unmute') : tr('player.mute'),
              'aria-label': state.muted ? tr('player.unmute') : tr('player.mute'),
              onClick: () => controller.toggleMute(),
            }, state.muted ? h(IconMute, { size: 15 }) : h(IconVolume, { size: 15 })),
            h('input', {
              className: 'gf-range gf-volume',
              type: 'range',
              min: 0,
              max: 1,
              step: 0.01,
              value: state.muted ? 0 : state.settings.volume,
              'aria-label': tr('player.volume'),
              onChange: (event) => controller.setVolume(Number(event.target.value)),
              style: { '--gf-pct': (state.muted ? 0 : state.settings.volume * 100) + '%' },
            })),
          h('div', { className: 'gf-transport' },
            h('button', { type: 'button', className: 'gf-icon-btn gf-step', title: tr('player.prev'), 'aria-label': tr('player.prev'), onClick: () => controller.prev() }, h(IconPrev, { size: 17 })),
            h('button', {
              type: 'button',
              className: 'gf-play' + (state.playing ? ' is-playing' : '') + (state.buffering ? ' is-buffering' : ''),
              title: state.playing ? tr('player.pause') : tr('player.play'),
              'aria-label': state.playing ? tr('player.pause') : tr('player.play'),
              onClick: () => controller.toggle(),
            }, state.buffering ? h(IconSpinner, { size: 20 }) : state.playing ? h(IconPause, { size: 20 }) : h(IconPlay, { size: 20 })),
            h('button', { type: 'button', className: 'gf-icon-btn gf-step', title: tr('player.next'), 'aria-label': tr('player.next'), onClick: () => controller.next() }, h(IconNext, { size: 17 }))),
          h('div', { className: 'gf-controls-side gf-controls-right' },
            h('button', { type: 'button', className: 'gf-icon-btn', title: tr('player.upload'), 'aria-label': tr('player.upload'), onClick: () => fileRef.current != null && fileRef.current.click() }, h(IconUpload, { size: 16 })),
            h('button', { type: 'button', className: 'gf-icon-btn', title: tr('player.search'), 'aria-label': tr('player.search'), onClick: () => controller.setView('search') }, h(IconSearch, { size: 16 })),
            h('input', {
              ref: fileRef,
              type: 'file',
              accept: 'audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.opus,.wma,.webm',
              className: 'gf-hidden',
              onChange: (event) => {
                const file = event.target.files != null ? event.target.files[0] : null
                if (file != null) controller.loadLocalFile(file)
                event.target.value = ''
              },
            }))),
        h('div', { className: 'gf-player-caption' },
          h('span', { className: 'gf-source-line' }, current != null ? (current.source === 'local' ? tr('stage.source.local') : tr('stage.preview')) : '—'),
          h('span', { className: 'gf-player-title' }, current != null ? current.title : '')))
    }

    function Toast({ state, tr }) {
      if (state.toast == null) return null
      return h('div', { className: 'gf-toast' + (state.toast.tone === 'error' ? ' is-error' : ''), role: 'status', 'aria-live': 'polite' },
        state.toast.tone === 'success' ? h(IconCheck, { size: 14 }) : null,
        h('span', null, tr(state.toast.key, state.toast.vars)))
    }

    // ---------------------------------------------------------------------
    // Styles
    // ---------------------------------------------------------------------

    const CSS = String.raw`
.gf-root {
  --gf-accent: #c45445;
  --gf-ui: #f3ecdf;
  --gf-ui-dim: rgba(243, 236, 223, 0.68);
  --gf-border: rgba(255, 255, 255, 0.12);
  --gf-control: rgba(255, 255, 255, 0.075);
  --gf-control-strong: rgba(255, 255, 255, 0.13);
  --gf-track: rgba(255, 255, 255, 0.19);
  --gf-nav-active-bg: #efe4d0;
  --gf-nav-active-ink: #2b1b18;
  --gf-scene: rgba(4, 3, 3, 0.72);
  --gf-veil: rgba(9, 7, 7, var(--gf-dim, 0.22));
  --gf-title-font: "Yunjian Brush", "STXingkai", "华文行楷", "KaiTi", "STKaiti", cursive;
  position: fixed;
  inset: 0;
  z-index: 70;
  pointer-events: none;
  color: var(--gf-ui);
  font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
.gf-root.gf-light {
  --gf-ui: #342a24;
  --gf-ui-dim: rgba(52, 42, 36, 0.7);
  --gf-border: rgba(62, 44, 32, 0.17);
  --gf-control: rgba(255, 255, 255, 0.3);
  --gf-control-strong: rgba(255, 255, 255, 0.46);
  --gf-track: rgba(54, 39, 29, 0.19);
  --gf-nav-active-bg: #342a24;
  --gf-nav-active-ink: #f6efe2;
  --gf-scene: rgba(61, 46, 35, 0.26);
  --gf-veil: rgba(250, 246, 237, var(--gf-dim, 0.22));
}
.gf-root.gf-page {
  position: relative;
  inset: auto;
  z-index: auto;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: auto;
  background: var(--gf-bg);
}
.gf-page .gf-top {
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  box-sizing: border-box;
  padding: 22px 30px 0;
}
.gf-page .gf-main {
  width: min(860px, 100%);
  margin: 0 auto;
}
.gf-page .gf-player {
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  box-sizing: border-box;
  padding: 10px 30px 18px;
}
.gf-page .gf-stage { padding: 30px 28px 0; }
.gf-page .gf-panel-view { padding: 24px 28px 0; }
.gf-page .gf-toast { bottom: 118px; }
.gf-page .gf-lyric-big { font-size: clamp(var(--gf-size, 48px), 4.5vw, 82px); }
.gf-panel-glyph {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}
.gf-panel-live {
  position: absolute;
  top: -1px;
  right: -2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--gf-accent, #c45445);
  box-shadow: 0 0 0 1.5px var(--dsw-specific-sidebar-fill, #1b1717);
}
.gf-root button,
.gf-root input,
.gf-root textarea,
.gf-root select { font-family: inherit; }
.gf-root .gf-roll-line,
.gf-root .gf-ghost,
.gf-root .gf-lyric-input { font-family: var(--gf-lyric-font); }
.gf-root .gf-word-chip { font-family: var(--gf-title-font); }
.gf-root button { -webkit-tap-highlight-color: transparent; }
.gf-root :focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, #e8c98d);
  outline-offset: 2px;
}
.gf-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: auto;
  background: rgba(8, 6, 6, 0.55);
  backdrop-filter: blur(3px);
  animation: gf-fade 260ms ease-out;
}
.gf-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(464px, 100vw);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  pointer-events: auto;
  outline: none;
  color: var(--gf-text, #f5efe3);
  background: var(--gf-bg);
  box-shadow: -28px 0 80px rgba(0, 0, 0, 0.55);
  animation: gf-slide 430ms cubic-bezier(0.22, 1, 0.36, 1);
}
.gf-art,
.gf-art-image,
.gf-art-veil,
.gf-glow,
.gf-ink-scene,
.gf-particles,
.gf-grain {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.gf-art { z-index: 0; background: var(--gf-bg); }
.gf-art-image {
  z-index: 0;
  background-image: var(--gf-bg-image, none);
  background-size: cover;
  background-position: center;
  filter: saturate(0.9) contrast(1.04);
}
.gf-art-veil { z-index: 1; background: var(--gf-veil); }
.gf-glow {
  z-index: 2;
  background:
    radial-gradient(110% 58% at 14% 0%, rgba(255, 230, 190, 0.12), transparent 58%),
    radial-gradient(95% 54% at 82% 102%, rgba(183, 51, 54, 0.2), transparent 68%);
}
.gf-light .gf-glow {
  background:
    radial-gradient(110% 58% at 14% 0%, rgba(255, 255, 255, 0.5), transparent 58%),
    radial-gradient(95% 54% at 82% 102%, rgba(183, 82, 61, 0.09), transparent 68%);
}
.gf-ink-scene { z-index: 3; width: 100%; height: 100%; color: var(--gf-scene); }
.gf-particles { z-index: 4; overflow: hidden; }
.gf-grain {
  z-index: 5;
  opacity: 0.22;
  background-image: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.045) 0 1px, transparent 1px 3px);
  mix-blend-mode: overlay;
}
.gf-top,
.gf-main,
.gf-player {
  position: relative;
  z-index: 6;
}
.gf-top {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 17px 18px 0;
}
.gf-brand {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
}
.gf-brand-seal {
  flex: none;
  display: grid;
  place-items: center;
  width: 29px;
  height: 29px;
  box-sizing: border-box;
  border: 1px solid rgba(196, 84, 69, 0.66);
  border-radius: 4px;
  color: var(--gf-accent);
  background: rgba(196, 84, 69, 0.07);
  font-family: var(--gf-title-font);
  font-size: 15px;
  line-height: 1;
  transform: rotate(-3deg);
}
.gf-brand-copy { display: flex; flex-direction: column; min-width: 0; }
.gf-brand-name {
  font-family: var(--gf-title-font);
  font-size: 20px;
  line-height: 1.1;
  letter-spacing: 0.16em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gf-brand-sub {
  margin-top: 3px;
  color: var(--gf-ui-dim);
  font-size: 8px;
  line-height: 1.1;
  letter-spacing: 0.18em;
  white-space: nowrap;
}
.gf-nav {
  flex: none;
  display: flex;
  align-items: center;
  gap: 1px;
  padding: 3px;
  border: 1px solid var(--gf-border);
  border-radius: 999px;
  background: var(--gf-control);
  backdrop-filter: blur(10px);
}
.gf-nav button {
  min-width: 33px;
  height: 26px;
  padding: 0 9px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--gf-ui-dim);
  font-size: 11px;
  line-height: 1;
  letter-spacing: 0.12em;
  cursor: pointer;
  transition: color 160ms ease, background 160ms ease;
}
.gf-nav button:hover { color: var(--gf-ui); }
.gf-nav button.is-active {
  background: var(--gf-nav-active-bg);
  color: var(--gf-nav-active-ink);
}
.gf-icon-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  background: transparent;
  color: var(--gf-ui-dim);
  cursor: pointer;
  transition: color 160ms ease, background 160ms ease, border-color 160ms ease;
}
.gf-icon-btn:hover {
  color: var(--gf-ui);
  background: var(--gf-control);
  border-color: var(--gf-border);
}
.gf-close { margin-left: 2px; }
.gf-main { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.gf-view { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.gf-stage { padding: 24px 24px 0; }
.gf-stage-head { flex: none; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
.gf-title-block { min-width: 0; padding-top: 7px; }
.gf-title {
  margin: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--gf-ui);
  font-family: var(--gf-title-font);
  font-size: clamp(28px, 7.2vw, 36px);
  font-weight: 500;
  line-height: 1.14;
  letter-spacing: 0.055em;
  text-shadow: 0 2px 20px rgba(0, 0, 0, 0.28);
}
.gf-artist {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 9px;
  color: var(--gf-ui-dim);
  font-size: 11px;
  letter-spacing: 0.13em;
}
.gf-dot { opacity: 0.5; }
.gf-album {
  max-width: 190px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gf-badges { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; margin-top: 12px; }
.gf-badge {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: 3px 7px;
  border: 1px solid var(--gf-border);
  border-radius: 999px;
  background: var(--gf-control);
  color: var(--gf-ui-dim);
  font-size: 9px;
  line-height: 1.2;
  letter-spacing: 0.08em;
  white-space: nowrap;
}
.gf-badge.is-quiet { background: transparent; }
.gf-badge.is-demo {
  border-color: rgba(231, 201, 143, 0.42);
  color: #e7c98f;
}
.gf-badge.is-warn {
  border-color: rgba(196, 84, 69, 0.4);
  color: #e7a294;
}
.gf-badge.is-busy {
  gap: 4px;
  border-color: rgba(231, 201, 143, 0.32);
  color: #e7c98f;
}
.gf-stamp {
  position: relative;
  flex: none;
  width: 108px;
  height: 130px;
  margin-top: 1px;
  transform: rotate(3.2deg);
}
.gf-stamp-frame {
  position: relative;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 5px 5px 17px;
  background: #eee4d0;
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.34);
}
.gf-stamp-frame::after {
  content: "";
  position: absolute;
  inset: 3px;
  border: 1px solid rgba(58, 40, 28, 0.22);
  pointer-events: none;
}
.gf-stamp-frame img,
.gf-stamp-fallback {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.86) contrast(1.05);
}
.gf-stamp-svg { display: block; width: 100%; height: 100%; }
.gf-seal {
  position: absolute;
  left: -15px;
  bottom: 7px;
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  box-sizing: border-box;
  border: 1.5px solid rgba(171, 65, 52, 0.72);
  border-radius: 50%;
  background: rgba(238, 228, 208, 0.78);
  color: rgba(156, 57, 45, 0.9);
  font-family: var(--gf-title-font);
  font-size: 12px;
  line-height: 1.05;
  letter-spacing: 0.1em;
  writing-mode: vertical-rl;
  transform: rotate(-11deg);
  backdrop-filter: blur(5px);
}
.gf-lyrics-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 6px 6px 0;
}
.gf-roll {
  position: relative;
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
}
.gf-roll-track {
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}
.gf-roll-line {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0 24px;
  box-sizing: border-box;
  border: 0;
  background: transparent;
  color: var(--gf-text);
  font-family: var(--gf-lyric-font);
  font-size: 15px;
  line-height: var(--gf-line-gap, 1.3);
  letter-spacing: 0.1em;
  text-align: var(--gf-align, center);
  text-shadow: var(--gf-shadow);
  opacity: 0.27;
  cursor: pointer;
  transition: opacity 220ms ease, font-size 220ms ease, letter-spacing 220ms ease;
}
.gf-roll-line .gf-roll-text {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gf-roll-line.is-near { opacity: 0.45; }
.gf-roll-line.is-active {
  font-size: min(var(--gf-size, 48px), clamp(20px, 4.2vw, 44px));
  opacity: 1;
  line-height: min(var(--gf-line-gap, 1.3), 1.4);
  letter-spacing: 0.075em;
  text-shadow: var(--gf-shadow);
}
.gf-roll-line.is-active .gf-roll-text {
  display: block;
  white-space: normal;
  text-overflow: clip;
  max-height: 2.8em;
}
.gf-char {
  display: inline-block;
  white-space: pre;
  will-change: opacity, transform, filter, text-shadow;
}
@keyframes gf-effect-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes gf-effect-rise {
  from { opacity: 0; translate: 0 0.38em; }
  to { opacity: 1; translate: 0 0; }
}
@keyframes gf-effect-slide-left {
  from { opacity: 0; translate: -0.72em 0; }
  to { opacity: 1; translate: 0 0; }
}
@keyframes gf-effect-slide-right {
  from { opacity: 0; translate: 0.72em 0; }
  to { opacity: 1; translate: 0 0; }
}
@keyframes gf-effect-drop {
  from { opacity: 0; translate: 0 -0.82em; }
  to { opacity: 1; translate: 0 0; }
}
@keyframes gf-effect-pop {
  from { opacity: 0; scale: 0.45; }
  to { opacity: 1; scale: 1; }
}
@keyframes gf-effect-spin {
  from { opacity: 0; rotate: -140deg; scale: 0.5; }
  to { opacity: 1; rotate: 0deg; scale: 1; }
}
@keyframes gf-effect-ink {
  from { filter: blur(0.38em); }
  to { filter: blur(0); }
}
@keyframes gf-effect-glow {
  0%, 100% { text-shadow: 0 0 0 rgba(231, 201, 143, 0); }
  50% { text-shadow: 0 0 calc(13px * var(--gf-effect-intensity, 1)) rgba(231, 201, 143, 0.8); }
}
@keyframes gf-effect-neon {
  0%, 100% { text-shadow: 0 0 2px rgba(231, 201, 143, 0.2); }
  35% { text-shadow: 0 0 7px rgba(231, 201, 143, 0.85), 0 0 18px rgba(196, 84, 69, 0.5); }
  55% { text-shadow: 0 0 2px rgba(231, 201, 143, 0.25); }
  75% { text-shadow: 0 0 10px rgba(159, 196, 178, 0.8), 0 0 22px rgba(196, 84, 69, 0.35); }
}
@keyframes gf-effect-sway {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 calc(-0.075em * var(--gf-effect-intensity, 1)); }
}
@keyframes gf-effect-twinkle {
  0%, 100% { text-shadow: 0 0 0 rgba(255, 247, 220, 0); }
  50% { text-shadow: 0 0 7px rgba(255, 247, 220, 0.95), 0 0 15px rgba(231, 201, 143, 0.55); }
}
@keyframes gf-effect-shimmer {
  from { background-position: 220% 0; }
  to { background-position: -220% 0; }
}
@keyframes gf-effect-rainbow {
  from { background-position: 0% 50%; }
  to { background-position: 200% 50%; }
}
.gf-roll-line:hover { opacity: 0.72; }
.gf-roll-line.is-active:hover { opacity: 1; }
.gf-ghost {
  max-width: 92%;
  min-height: 18px;
  padding: 0 8px;
  border: 0;
  background: transparent;
  color: var(--gf-text);
  font-family: var(--gf-lyric-font);
  font-size: 14px;
  line-height: 1.7;
  letter-spacing: 0.13em;
  text-align: center;
  text-shadow: var(--gf-shadow);
  opacity: 0.43;
  cursor: pointer;
  transition: opacity 180ms ease;
  white-space: pre-wrap;
}
.gf-ghost:hover { opacity: 0.7; }
.gf-ghost.is-placeholder { opacity: 0.14; cursor: default; }
.gf-lyric-big-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  max-height: 58%;
  overflow: hidden;
}
.gf-lyric-big {
  max-width: 100%;
  padding: 8px 4px;
  color: var(--gf-text);
  font-family: var(--gf-lyric-font);
  font-size: var(--gf-size, 48px);
  font-weight: 400;
  line-height: var(--gf-line-gap, 1.5);
  letter-spacing: 0.075em;
  text-align: var(--gf-align, center);
  text-shadow: var(--gf-shadow);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  text-wrap: balance;
  animation: gf-lyric-in 620ms cubic-bezier(0.22, 1, 0.36, 1);
}
.gf-word-chip {
  position: absolute;
  right: 4px;
  top: 53%;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid var(--gf-border);
  border-radius: 11px;
  background: var(--gf-control);
  color: var(--gf-ui-dim);
  font-family: var(--gf-title-font);
  font-size: 15px;
  letter-spacing: 0;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: color 160ms ease, background 160ms ease;
}
.gf-word-chip:hover { color: var(--gf-ui); background: var(--gf-control-strong); }
.gf-stage-hint {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 15px;
  color: var(--gf-ui-dim);
  font-size: 10px;
  line-height: 1.5;
  letter-spacing: 0.08em;
  text-align: center;
}
.gf-hint-dot { opacity: 0.75; }
.gf-hint-dot::before { content: "·"; margin-right: 8px; opacity: 0.45; }
.gf-stage-actions {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px;
  padding: 7px 0 9px;
}
.gf-text-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 28px;
  padding: 4px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--gf-ui-dim);
  font-size: 10px;
  line-height: 1.2;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: color 160ms ease, background 160ms ease, border-color 160ms ease;
}
.gf-text-btn:hover {
  color: var(--gf-ui);
  background: var(--gf-control);
  border-color: var(--gf-border);
}
.gf-text-btn.is-danger:hover { color: #e79b8f; }
.gf-text-btn.is-fav { color: #e7c98f; }
.gf-text-btn.is-fav svg { fill: currentColor; }
.gf-text-btn.gf-upload-cta {
  border-color: rgba(196, 84, 69, 0.38);
  background: rgba(196, 84, 69, 0.12);
  color: var(--gf-ui);
}
.gf-text-btn.gf-upload-cta:hover { background: rgba(196, 84, 69, 0.22); }
.gf-pill-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 6px 16px;
  border: 1px solid var(--gf-border);
  border-radius: 999px;
  background: var(--gf-control);
  color: var(--gf-ui);
  font-size: 11px;
  letter-spacing: 0.1em;
  cursor: pointer;
}
.gf-pill-btn:hover { background: var(--gf-control-strong); }
.gf-pill-btn.is-accent {
  border-color: rgba(196, 84, 69, 0.42);
  background: rgba(196, 84, 69, 0.16);
}
.gf-empty-actions { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
.gf-lyric-empty {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 10px 20px 34px;
  text-align: center;
}
.gf-empty-mark {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 6px;
  border: 1px solid var(--gf-border);
  border-radius: 50%;
  color: var(--gf-accent);
  font-family: var(--gf-title-font);
  font-size: 23px;
  opacity: 0.8;
}
.gf-empty-title {
  margin: 0;
  color: var(--gf-text);
  font-family: var(--gf-title-font);
  font-size: 25px;
  letter-spacing: 0.08em;
}
.gf-empty-hint {
  max-width: 280px;
  margin: 0 0 7px;
  color: var(--gf-ui-dim);
  font-size: 11px;
  line-height: 1.8;
}
.gf-panel-view { padding: 20px 22px 0; overflow: hidden; }
.gf-view-head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.gf-view-title {
  margin: 0;
  color: var(--gf-ui);
  font-family: var(--gf-title-font);
  font-size: 25px;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.07em;
}
.gf-view-sub {
  max-width: 336px;
  margin: 6px 0 0;
  color: var(--gf-ui-dim);
  font-size: 11px;
  line-height: 1.75;
  letter-spacing: 0.02em;
}
.gf-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 3px 2px 18px;
  scrollbar-width: thin;
  scrollbar-color: var(--gf-track) transparent;
  overscroll-behavior: contain;
}
.gf-scroll::-webkit-scrollbar { width: 5px; }
.gf-scroll::-webkit-scrollbar-thumb { background: var(--gf-track); border-radius: 99px; }
.gf-field-block { margin-bottom: 20px; }
.gf-field-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
  color: var(--gf-ui);
  font-size: 11px;
  letter-spacing: 0.08em;
}
.gf-field-note {
  margin: 7px 0 0;
  color: var(--gf-ui-dim);
  font-size: 10px;
  line-height: 1.65;
  letter-spacing: 0.02em;
}
.gf-two-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.gf-labeled-input { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.gf-labeled-input > span { color: var(--gf-ui-dim); font-size: 9px; letter-spacing: 0.1em; }
.gf-labeled-input input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--gf-border);
  border-radius: 8px;
  background: var(--gf-control);
  color: var(--gf-ui);
  font-size: 12px;
  outline: none;
}
.gf-labeled-input input:focus { border-color: rgba(196, 84, 69, 0.55); }
.gf-lyric-input {
  width: 100%;
  min-height: 168px;
  box-sizing: border-box;
  resize: vertical;
  padding: 12px 13px;
  border: 1px solid var(--gf-border);
  border-radius: 10px;
  background: var(--gf-control);
  color: var(--gf-text);
  font-family: var(--gf-lyric-font);
  font-size: 15px;
  line-height: 1.85;
  letter-spacing: 0.04em;
  outline: none;
}
.gf-lyric-input:focus { border-color: rgba(196, 84, 69, 0.55); }
.gf-lyric-input.is-drag { border-color: var(--gf-accent); background: rgba(196, 84, 69, 0.12); }
.gf-inline-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 9px;
}
.gf-primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 13px;
  border: 1px solid rgba(196, 84, 69, 0.45);
  border-radius: 8px;
  background: linear-gradient(150deg, rgba(199, 83, 66, 0.95), rgba(143, 43, 37, 0.96));
  color: #fff5e6;
  font-size: 11px;
  line-height: 1;
  letter-spacing: 0.06em;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(62, 12, 10, 0.28);
}
.gf-primary-btn:hover { filter: brightness(1.08); }
.gf-primary-btn:disabled { opacity: 0.55; cursor: default; filter: none; }
.gf-hidden { display: none !important; }
.gf-foot-note { margin: 4px 0 8px; color: var(--gf-ui-dim); font-size: 9px; line-height: 1.7; }
.gf-lyric-tools {
  margin-bottom: 18px;
  padding: 11px 12px;
  border: 1px solid var(--gf-border);
  border-radius: 10px;
  background: var(--gf-control);
}
.gf-tool-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.gf-tool-row + .gf-tool-row { margin-top: 8px; }
.gf-tool-row.is-between { justify-content: space-between; }
.gf-duration-field {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--gf-ui-dim);
  font-size: 10px;
  white-space: nowrap;
}
.gf-duration-field input {
  width: 62px;
  height: 27px;
  box-sizing: border-box;
  padding: 0 6px;
  border: 1px solid var(--gf-border);
  border-radius: 6px;
  background: var(--gf-control);
  color: var(--gf-ui);
  font-size: 11px;
  text-align: right;
}
.gf-tool-note {
  margin: 7px 0 0;
  color: var(--gf-ui-dim);
  font-size: 9px;
  line-height: 1.6;
}
.gf-range {
  --gf-pct: 0%;
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 18px;
  margin: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}
.gf-range::-webkit-slider-runnable-track {
  height: 2px;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--gf-accent) 0 var(--gf-pct), var(--gf-track) var(--gf-pct) 100%);
}
.gf-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 9px;
  height: 9px;
  margin-top: -3.5px;
  border: 0;
  border-radius: 50%;
  background: var(--gf-ui);
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.16);
  opacity: 0;
  transition: opacity 150ms ease;
}
.gf-range:hover::-webkit-slider-thumb,
.gf-range:focus-visible::-webkit-slider-thumb { opacity: 1; }
.gf-range:disabled { opacity: 0.4; cursor: default; }
.gf-range::-moz-range-track { height: 2px; border-radius: 99px; background: var(--gf-track); }
.gf-range::-moz-range-progress { height: 2px; border-radius: 99px; background: var(--gf-accent); }
.gf-range::-moz-range-thumb {
  width: 9px;
  height: 9px;
  border: 0;
  border-radius: 50%;
  background: var(--gf-ui);
  opacity: 0;
}
.gf-range:hover::-moz-range-thumb { opacity: 1; }
.gf-range-row {
  display: grid;
  grid-template-columns: 64px 1fr 44px;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  color: var(--gf-ui-dim);
  font-size: 10px;
  letter-spacing: 0.04em;
}
.gf-range-row .gf-range::-webkit-slider-thumb { opacity: 1; }
.gf-range-value {
  color: var(--gf-ui-dim);
  font-size: 9px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.gf-search-form {
  flex: none;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 3px 3px 3px 11px;
  margin-bottom: 9px;
  border: 1px solid var(--gf-border);
  border-radius: 11px;
  background: var(--gf-control);
}
.gf-search-icon { display: inline-flex; color: var(--gf-ui-dim); }
.gf-search-form input {
  flex: 1;
  min-width: 0;
  height: 30px;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--gf-ui);
  font-size: 12px;
}
.gf-search-form input::placeholder { color: var(--gf-ui-dim); }
.gf-chips {
  flex: none;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 9px;
}
.gf-chips-label { color: var(--gf-ui-dim); font-size: 9px; letter-spacing: 0.1em; margin-right: 2px; }
.gf-chip {
  min-height: 24px;
  padding: 2px 8px;
  border: 1px solid var(--gf-border);
  border-radius: 999px;
  background: transparent;
  color: var(--gf-ui-dim);
  font-size: 9px;
  cursor: pointer;
}
.gf-chip:hover { color: var(--gf-ui); background: var(--gf-control); }
.gf-search-scroll { padding-bottom: 4px; }
.gf-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 180px;
  padding: 26px 20px;
  color: var(--gf-ui-dim);
  text-align: center;
}
.gf-state p { margin: 0; max-width: 300px; font-size: 11px; line-height: 1.8; }
.gf-state.is-intro { min-height: 210px; }
.gf-state-mark {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: 2px;
  border: 1px solid var(--gf-border);
  border-radius: 50%;
  color: var(--gf-accent);
  font-family: var(--gf-title-font);
  font-size: 21px;
}
.gf-state-hint { opacity: 0.7; font-size: 9px !important; letter-spacing: 0.06em; }
.gf-results { display: flex; flex-direction: column; gap: 2px; }
.gf-result {
  display: flex;
  align-items: center;
  gap: 3px;
  border: 1px solid transparent;
  border-radius: 10px;
  transition: background 160ms ease, border-color 160ms ease;
}
.gf-result:hover { background: var(--gf-control); border-color: var(--gf-border); }
.gf-result.is-current { background: rgba(196, 84, 69, 0.13); border-color: rgba(196, 84, 69, 0.28); }
.gf-result-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 6px;
  border: 0;
  background: transparent;
  color: var(--gf-ui);
  text-align: left;
  cursor: pointer;
}
.gf-result-art-wrap {
  position: relative;
  flex: none;
  width: 42px;
  height: 42px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--gf-control-strong);
}
.gf-result-art-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.gf-result-art-fallback { display: grid; place-items: center; width: 100%; height: 100%; color: var(--gf-ui-dim); }
.gf-result-play {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(14, 10, 9, 0.46);
  color: #fff6e7;
  opacity: 0;
  transition: opacity 160ms ease;
}
.gf-result:hover .gf-result-play,
.gf-result.is-current .gf-result-play { opacity: 1; }
.gf-result-copy { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.gf-result-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  line-height: 1.3;
}
.gf-result-artist {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--gf-ui-dim);
  font-size: 10px;
  line-height: 1.3;
}
.gf-result-meta {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  padding-left: 4px;
}
.gf-duration { color: var(--gf-ui-dim); font-size: 10px; font-variant-numeric: tabular-nums; }
.gf-live-dot { color: var(--gf-accent); font-size: 8px; letter-spacing: 0.04em; }
.gf-result-link {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--gf-ui-dim);
  cursor: pointer;
}
.gf-result-link:hover { color: var(--gf-ui); background: var(--gf-control-strong); }
.gf-result-link.is-fav { color: #e7c98f; }
.gf-result-link.is-fav svg { fill: currentColor; }
.gf-result-link.is-danger:hover { color: #e79b8f; }
.gf-library-section {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--gf-border);
}
.gf-external {
  flex: none;
  margin-top: 4px;
  padding: 9px 0 12px;
  border-top: 1px solid var(--gf-border);
}
.gf-external-label { display: block; margin-bottom: 5px; color: var(--gf-ui-dim); font-size: 10px; letter-spacing: 0.07em; }
.gf-external-links { display: flex; flex-wrap: wrap; gap: 10px; }
.gf-external-links a {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--gf-ui);
  font-size: 10px;
  text-decoration: none;
  border-bottom: 1px solid var(--gf-border);
}
.gf-external-links a:hover { color: var(--gf-accent); border-color: var(--gf-accent); }
.gf-disclaimer { margin: 7px 0 0; color: var(--gf-ui-dim); font-size: 9px; line-height: 1.55; opacity: 0.85; }
.gf-section { margin-bottom: 21px; }
.gf-section-title {
  margin-bottom: 9px;
  color: var(--gf-ui-dim);
  font-size: 9px;
  line-height: 1.3;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.gf-swatches { display: flex; flex-wrap: wrap; gap: 8px; }
.gf-effect-grid { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 2px; }
.gf-effect-chip {
  min-height: 28px;
  padding: 3px 10px;
  border: 1px solid var(--gf-border);
  border-radius: 999px;
  background: transparent;
  color: var(--gf-ui-dim);
  font-size: 10px;
  letter-spacing: 0.02em;
  cursor: pointer;
}
.gf-effect-chip:hover { color: var(--gf-ui); background: var(--gf-control); }
.gf-effect-chip.is-active {
  border-color: rgba(196, 84, 69, 0.5);
  background: rgba(196, 84, 69, 0.17);
  color: var(--gf-ui);
}
.gf-auto-panel {
  display: flex;
  align-items: stretch;
  gap: 10px;
  margin-top: 9px;
}
.gf-auto-preview {
  flex: 0 0 112px;
  min-height: 78px;
  border: 1px solid var(--gf-border);
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}
.gf-auto-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}
.gf-auto-copy .gf-field-label { margin-bottom: 1px; }
.gf-auto-copy .gf-text-btn { margin-top: 3px; padding-left: 0; padding-right: 0; }
.gf-swatch {
  position: relative;
  width: 64px;
  height: 68px;
  padding: 4px;
  border: 1px solid var(--gf-border);
  border-radius: 9px;
  background: transparent;
  cursor: pointer;
}
.gf-swatch-preview {
  display: block;
  width: 100%;
  height: 42px;
  border-radius: 5px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
}
.gf-swatch-label {
  display: block;
  margin-top: 4px;
  color: var(--gf-ui-dim);
  font-size: 8px;
  line-height: 1;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.gf-swatch.is-active { border-color: var(--gf-accent); box-shadow: 0 0 0 1px var(--gf-accent); }
.gf-swatch.is-active .gf-swatch-label { color: var(--gf-ui); }
.gf-swatch[data-preset="xuan"] .gf-swatch-preview { background: linear-gradient(176deg, #3c4347, #3a2525 58%, #8d2029); }
.gf-swatch[data-preset="chi"] .gf-swatch-preview { background: linear-gradient(178deg, #1b1a1c, #4e1118 72%, #841722); }
.gf-swatch[data-preset="qing"] .gf-swatch-preview { background: linear-gradient(180deg, #29363b, #233c36 74%, #47604f); }
.gf-swatch[data-preset="mo"] .gf-swatch-preview { background: linear-gradient(180deg, #0b0b0d, #171311 55%, #2a1b19); }
.gf-swatch[data-preset="su"] .gf-swatch-preview { background: linear-gradient(177deg, #f2ecdf, #dcc9b1); }
.gf-select-wrap { position: relative; margin-bottom: 4px; }
.gf-select-wrap svg { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); color: var(--gf-ui-dim); pointer-events: none; }
.gf-select-wrap select {
  width: 100%;
  height: 34px;
  padding: 0 30px 0 10px;
  appearance: none;
  border: 1px solid var(--gf-border);
  border-radius: 8px;
  background: var(--gf-control);
  color: var(--gf-ui);
  font-size: 11px;
  outline: none;
}
.gf-select-wrap option { background: #241c19; color: #f3ecdf; }
.gf-light .gf-select-wrap option { background: #f2ecdf; color: #342a24; }
.gf-font-preview {
  margin-top: 9px;
  padding: 12px 8px;
  min-height: 44px;
  box-sizing: border-box;
  border-top: 1px solid var(--gf-border);
  border-bottom: 1px solid var(--gf-border);
  color: var(--gf-text);
  font-size: 24px;
  line-height: 1.4;
  letter-spacing: 0.07em;
  text-align: center;
  overflow: hidden;
}
.gf-font-preview.is-vertical {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 132px;
  padding: 10px 0;
}
.gf-color-row { display: flex; align-items: center; gap: 9px; }
.gf-color-row input[type="color"] {
  width: 34px;
  height: 34px;
  padding: 2px;
  border: 1px solid var(--gf-border);
  border-radius: 8px;
  background: var(--gf-control);
  cursor: pointer;
}
.gf-color-dot {
  width: 21px;
  height: 21px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 50%;
  cursor: pointer;
}
.gf-color-dot.is-active { outline: 2px solid var(--gf-accent); outline-offset: 2px; }
.gf-seg {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--gf-border);
  border-radius: 8px;
  background: var(--gf-control);
}
.gf-seg button {
  min-width: 38px;
  height: 25px;
  padding: 0 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--gf-ui-dim);
  font-size: 10px;
  cursor: pointer;
}
.gf-seg button.is-active { background: var(--gf-nav-active-bg); color: var(--gf-nav-active-ink); }
.gf-option-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 38px;
  border-bottom: 1px solid var(--gf-border);
  color: var(--gf-ui);
  font-size: 10px;
  letter-spacing: 0.04em;
}
.gf-switch {
  position: relative;
  flex: none;
  width: 38px;
  height: 21px;
  padding: 0;
  border: 1px solid var(--gf-border);
  border-radius: 999px;
  background: var(--gf-control);
  cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease;
}
.gf-switch[aria-checked="true"] { background: var(--gf-accent); border-color: var(--gf-accent); }
.gf-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: var(--gf-ui);
  transition: transform 160ms ease;
}
.gf-switch[aria-checked="true"] .gf-switch-knob { transform: translateX(17px); background: #fff6e8; }
.gf-reset { margin-top: 10px; }
.gf-player {
  flex: none;
  padding: 6px 19px 13px;
  border-top: 1px solid var(--gf-border);
  background: linear-gradient(0deg, rgba(8, 6, 6, 0.55), rgba(8, 6, 6, 0.04));
}
.gf-light .gf-player { background: linear-gradient(0deg, rgba(250, 246, 237, 0.64), rgba(250, 246, 237, 0.02)); }
.gf-progress-row {
  display: grid;
  grid-template-columns: 33px 1fr 33px;
  align-items: center;
  gap: 7px;
}
.gf-time {
  color: var(--gf-ui-dim);
  font-size: 9px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}
.gf-time:last-child { text-align: right; }
.gf-controls {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 6px;
  margin-top: 1px;
}
.gf-controls-side { display: flex; align-items: center; gap: 1px; min-width: 0; }
.gf-controls-left { justify-content: flex-start; }
.gf-controls-right { justify-content: flex-end; }
.gf-volume { width: 52px; margin-left: 1px; }
.gf-transport { display: flex; align-items: center; gap: 5px; }
.gf-step { width: 29px; height: 29px; }
.gf-play {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  padding: 0;
  border: 1px solid rgba(255, 235, 206, 0.26);
  border-radius: 50%;
  background: linear-gradient(155deg, #cf604d, #8f2b2b);
  color: #fff4e4;
  cursor: pointer;
  box-shadow: 0 9px 22px rgba(58, 9, 9, 0.42);
  transition: transform 160ms ease, filter 160ms ease;
}
.gf-play:hover { transform: translateY(-1px); filter: brightness(1.07); }
.gf-play:active { transform: translateY(0) scale(0.98); }
.gf-play.is-playing { box-shadow: 0 0 0 4px rgba(196, 84, 69, 0.1), 0 9px 24px rgba(58, 9, 9, 0.45); }
.gf-player-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 4px;
  color: var(--gf-ui-dim);
  font-size: 9px;
  line-height: 1.4;
  letter-spacing: 0.05em;
}
.gf-source-line { flex: none; opacity: 0.72; }
.gf-player-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; opacity: 0.56; }
.gf-toast {
  position: absolute;
  left: 50%;
  bottom: 112px;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 6px;
  max-width: calc(100% - 40px);
  padding: 8px 13px;
  border: 1px solid var(--gf-border);
  border-radius: 999px;
  background: rgba(22, 16, 14, 0.92);
  color: #f7eddd;
  font-size: 10px;
  line-height: 1.4;
  text-align: center;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  transform: translateX(-50%);
  animation: gf-toast-in 240ms ease-out;
}
.gf-toast.is-error { border-color: rgba(196, 84, 69, 0.5); color: #ffd9ce; }
.gf-light .gf-toast { background: rgba(246, 239, 225, 0.96); color: #342a24; }
.gf-eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; margin-left: auto; }
.gf-eq i {
  display: block;
  width: 2px;
  border-radius: 1px;
  background: var(--dsw-alias-brand-primary, #c45445);
  animation: gf-eq 900ms ease-in-out infinite;
}
.gf-eq i:nth-child(1) { height: 6px; animation-delay: -180ms; }
.gf-eq i:nth-child(2) { height: 11px; animation-delay: -420ms; }
.gf-eq i:nth-child(3) { height: 8px; animation-delay: -60ms; }
.gf-foot {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 9px;
  box-sizing: border-box;
  border: 0;
  border-inline: 3px solid transparent;
  border-radius: var(--dsw-radius-md, 12px);
  background: transparent;
  background-clip: padding-box;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 14px;
  line-height: 22px;
  text-align: left;
  cursor: pointer;
}
.gf-foot:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.gf-foot.is-open { background-color: var(--dsw-alias-interactive-bg-hover); }
.gf-foot.is-rail {
  width: 36px;
  height: 36px;
  padding: 0;
  border-inline: 0;
  justify-content: center;
  border-radius: var(--dsw-radius-md, 12px);
}
.gf-foot.is-rail .gf-eq { position: absolute; right: 4px; bottom: 6px; height: 8px; }
.gf-foot.is-rail .gf-eq i { width: 1.5px; }
.gf-foot-icon { display: inline-flex; flex: none; align-items: center; justify-content: center; }
.gf-foot-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gf-particles span {
  position: absolute;
  top: 100%;
  left: var(--gf-x);
  width: var(--gf-size);
  height: var(--gf-size);
  border-radius: 50%;
  background: rgba(238, 222, 194, 0.5);
  opacity: 0;
  animation: gf-drift var(--gf-dur) var(--gf-delay) linear infinite;
}
.gf-light .gf-particles span { background: rgba(84, 64, 48, 0.28); }
.gf-spin { animation: gf-spin 900ms linear infinite; }
.gf-vertical .gf-lyrics-stage { flex-direction: row; gap: 18px; }
.gf-vertical .gf-ghost { display: none; }
.gf-vertical .gf-lyric-big {
  writing-mode: vertical-rl;
  text-orientation: upright;
  max-height: 54vh;
  padding: 6px 0 6px 12px;
  font-size: calc(var(--gf-size, 48px) * 0.9);
  line-height: 1.6;
  letter-spacing: 0.13em;
  overflow: hidden;
}
.gf-vertical .gf-word-chip { top: auto; bottom: 30%; }
@keyframes gf-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes gf-slide { from { transform: translateX(34px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
@keyframes gf-lyric-in { from { opacity: 0; transform: translateY(10px); filter: blur(3px); } to { opacity: 1; transform: translateY(0); filter: blur(0); } }
@keyframes gf-toast-in { from { opacity: 0; transform: translate(-50%, 7px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes gf-spin { to { transform: rotate(360deg); } }
@keyframes gf-eq { 0%, 100% { transform: scaleY(0.45); } 50% { transform: scaleY(1); } }
@keyframes gf-drift {
  0% { transform: translate3d(0, 0, 0); opacity: 0; }
  12% { opacity: 0.55; }
  70% { opacity: 0.28; }
  100% { transform: translate3d(14px, -102vh, 0); opacity: 0; }
}
.gf-sync-overlay {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(9, 8, 7, 0.74);
  backdrop-filter: blur(10px);
}
.gf-sync-card {
  display: flex;
  flex-direction: column;
  width: min(920px, 100%);
  max-height: calc(100vh - 36px);
  overflow: hidden;
  border: 1px solid rgba(231, 201, 143, 0.24);
  border-radius: 20px;
  background: linear-gradient(145deg, rgba(46, 39, 34, 0.98), rgba(24, 20, 18, 0.99));
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.55);
  color: var(--gf-text, #f5efe3);
}
.gf-sync-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 12px;
  border-bottom: 1px solid rgba(231, 201, 143, 0.14);
}
.gf-sync-title { margin: 0; font-family: var(--gf-title-font); font-size: 24px; letter-spacing: 0.08em; }
.gf-sync-sub { margin: 5px 0 0; color: var(--gf-muted); font-size: 12px; line-height: 1.6; }
.gf-sync-body {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(250px, 0.8fr);
  gap: 16px;
  min-height: 0;
  padding: 14px 20px;
}
.gf-sync-wave-block { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.gf-sync-wave {
  display: block;
  width: 100%;
  height: 128px;
  border: 1px solid rgba(231, 201, 143, 0.16);
  border-radius: 12px;
  background: rgba(255, 247, 220, 0.04);
  cursor: pointer;
  touch-action: manipulation;
}
.gf-sync-wave-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.gf-sync-clock { font-variant-numeric: tabular-nums; font-size: 12px; color: var(--gf-accent, #e7c98f); }
.gf-sync-wave-note { margin-left: auto; color: var(--gf-muted); font-size: 11px; }
.gf-sync-lines {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-height: 0;
  max-height: min(54vh, 440px);
  overflow: auto;
  padding-right: 4px;
  scrollbar-width: thin;
}
.gf-sync-line {
  display: grid;
  grid-template-columns: 26px 72px minmax(0, 1fr);
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 8px 9px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--gf-text, #f5efe3);
  text-align: left;
  cursor: pointer;
}
.gf-sync-line:hover { background: rgba(255, 247, 220, 0.05); }
.gf-sync-line.is-active {
  border-color: rgba(231, 201, 143, 0.45);
  background: rgba(231, 201, 143, 0.1);
}
.gf-sync-line-index { color: var(--gf-muted); font-size: 10px; font-variant-numeric: tabular-nums; }
.gf-sync-line-time { color: var(--gf-accent, #e7c98f); font-size: 11px; font-variant-numeric: tabular-nums; }
.gf-sync-line-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; }
.gf-sync-empty { padding: 24px 12px; color: var(--gf-muted); font-size: 13px; line-height: 1.7; text-align: center; }
.gf-sync-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 20px 16px;
  border-top: 1px solid rgba(231, 201, 143, 0.14);
}
.gf-sync-hint { margin: 0; color: var(--gf-muted); font-size: 11px; line-height: 1.6; }
.gf-sync-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.gf-sync-tap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 16px;
  border: 1px solid rgba(231, 201, 143, 0.6);
  border-radius: 999px;
  background: linear-gradient(135deg, #c45445, #8d2029);
  color: #fff7dc;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.gf-sync-tap:disabled { opacity: 0.42; cursor: not-allowed; }
@media (max-width: 720px) {
  .gf-sync-overlay { padding: 8px; }
  .gf-sync-card { max-height: calc(100vh - 16px); border-radius: 14px; }
  .gf-sync-head { padding: 14px 14px 10px; }
  .gf-sync-title { font-size: 21px; }
  .gf-sync-body { grid-template-columns: 1fr; gap: 10px; padding: 10px 14px; }
  .gf-sync-wave { height: 92px; }
  .gf-sync-lines { max-height: 30vh; }
  .gf-sync-line { grid-template-columns: 22px 62px minmax(0, 1fr); padding: 7px; }
  .gf-sync-foot { padding: 10px 14px 12px; }
  .gf-sync-hint { display: none; }
  .gf-sync-actions { width: 100%; justify-content: flex-end; }
}
@media (max-height: 640px) {
  .gf-sync-wave { height: 76px; }
  .gf-sync-lines { max-height: 26vh; }
}
@media (min-width: 800px) {

  .gf-page .gf-title { font-size: 42px; }
  .gf-page .gf-stamp { width: 130px; height: 156px; }
  .gf-page .gf-stage-head { margin-top: 10px; }
  .gf-page .gf-lyrics-stage { gap: 22px; }
}
@media (max-height: 760px) {
  .gf-roll-line.is-active { font-size: min(var(--gf-size, 48px), clamp(18px, 3.4vw, 30px)); }
}
@media (max-width: 420px) {
  .gf-page .gf-top { padding: 14px 14px 0; }
  .gf-page .gf-stage { padding: 18px 15px 0; }
  .gf-page .gf-panel-view { padding: 17px 15px 0; }
  .gf-page .gf-player { padding: 5px 13px 12px; }
  .gf-top { padding: 14px 13px 0; }
  .gf-stage { padding: 18px 17px 0; }
  .gf-panel-view { padding: 17px 16px 0; }
  .gf-player { padding: 5px 14px 11px; }
  .gf-brand-sub { display: none; }
  .gf-nav button { min-width: 29px; padding: 0 7px; }
  .gf-stamp { width: 94px; height: 114px; }
  .gf-volume { display: none; }
  .gf-title { font-size: 28px; }
  .gf-view-sub { max-width: 270px; }
}
@media (max-height: 720px) {
  .gf-stage { padding-top: 14px; }
  .gf-stage-head { margin-top: 0; }
  .gf-stamp { width: 92px; height: 111px; }
  .gf-lyrics-stage { gap: 9px; }
  .gf-lyric-big-wrap { max-height: 52%; }
  .gf-lyric-empty { padding-bottom: 12px; }
  .gf-player-caption { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .gf-backdrop,
  .gf-drawer,
  .gf-lyric-big,
  .gf-toast,
  .gf-spin,
  .gf-eq i,
  .gf-particles span { animation: none !important; }
  .gf-char { animation: none !important; }
  .gf-play,
  .gf-nav button,
  .gf-text-btn,
  .gf-icon-btn { transition: none; }
}
`

    // ---------------------------------------------------------------------
    // Activation
    // ---------------------------------------------------------------------

    function insertCss(css) {
      if (typeof styles !== 'undefined' && styles != null && typeof styles.insert === 'function') {
        return styles.insert(css)
      }
      const element = document.createElement('style')
      element.setAttribute('data-yunjian-gufeng-player', '')
      element.textContent = css
      document.head.appendChild(element)
      return () => { element.remove() }
    }

    function apply(ctx) {
      const initialSettings = loadSettings()
      const store = createStore({
        open: false,
        view: 'stage',
        current: DEFAULT_TRACK,
        queue: [DEFAULT_TRACK],
        currentIndex: 0,
        playing: false,
        buffering: false,
        muted: false,
        time: 0,
        duration: 30,
        lyrics: parseLyrics(DEFAULT_LYRICS),
        draft: DEFAULT_LYRICS,
        lyricsSource: 'sample',
        lyricsLookup: 'idle',
        lyricsLoading: false,
        lyricsCredit: '',
        focusIndex: 1,
        offset: 0,
        settings: initialSettings,
        customFontReady: false,
        autoBg: seedPalette(DEFAULT_TRACK.title + '|' + DEFAULT_TRACK.artist + '|' + DEFAULT_LYRICS),
        favorites: readFavorites(),
        library: [],
        libraryLoading: false,
        toast: null,
        search: { query: '', status: 'idle', results: [], error: '' },
      })
      const controller = createController(store)
      controller.refreshAutoBackground()
      controller.loadLibrary()

      ctx.effect(() => insertCss(CSS))
      ctx.effect(() => ctx.locale.register(NS, { zh, en }))
      ctx.effect(() => () => controller.dispose())

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 12,
        label: '云笺',
        inject: () => ({ store }),
      }, PanelIcon))

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({ store, controller }),
      }, PlayerPage))
    }

    return {
      inject: ['slots', 'locale'],
      apply,
      __test: { parseLyrics, findActiveLine, formatTime, formatClock, formatLrcTimestamp, plainToLrc, seedPalette, fontStack, safeHttpUrl, parseTrackName, zh, en },
    }
  },
})
