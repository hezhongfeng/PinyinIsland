/**
 * 重新生成全部音轨。
 *
 * 旧音轨来自外部合成服务：22.05kHz、约 30kbps、峰值 0.18~0.78 不统一，
 * 且拼音直接喂给语音引擎时容易被当字母念。这里改用系统中文语音 Tingting，
 * 先把拼音 token 换成同音的常用汉字，再合成 44.1kHz 单声道 AAC 并统一响度，
 * 保证声调由汉字本身决定。
 *
 * 用法：
 *   node scripts/build-audio.mjs --dry   只检查 token 覆盖与文案，不写文件
 *   node scripts/build-audio.mjs         重新生成 public/audio 与 src/data/audio.json
 */
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const AUDIO_DIR = 'public/audio'
const MANIFEST = 'src/data/audio.json'
const VOICE = 'Tingting'
const RATE = 22050 // say 的固定输出采样率
const BITRATE = 48000
const PEAK = 0.89 // 约 -1 dBFS
const LEAD = 0.03 // 前留白，秒
const TAIL = 0.06 // 后留白，秒

/** 声母呼读音，单独出现时按教学念法读，避免读成英文字母。 */
const INITIALS = {
  b: '玻', p: '坡', m: '摸', f: '佛', d: '得', t: '特', n: '讷', l: '勒',
  g: '哥', k: '科', h: '喝', j: '基', q: '欺', x: '希', zh: '知', ch: '吃',
  sh: '诗', r: '日', z: '资', c: '雌', s: '思', y: '衣', w: '乌',
}

/** 单韵母字母，出现在拼读示范里时按韵母念法读。 */
const FINALS = { i: '衣', u: '乌', ü: '迂' }

/**
 * 单字母带调韵母：系统语音会把它们当字母名（`ā á ǎ à` 时长完全相同），
 * 必须换成同韵同调的汉字。
 */
const VOWELS = {
  ā: '阿', ē: '婀', é: '鹅', ě: '恶', è: '饿',
  ī: '衣', í: '移', ǐ: '椅', ì: '意',
  ō: '喔', ó: '哦', ǒ: '我', ò: '哦',
  ū: '乌', ú: '无', ǔ: '五', ù: '雾',
  ǖ: '迂', ǘ: '鱼', ǚ: '雨', ǜ: '玉',
}

/**
 * 本机语音无法正确复现的韵母：二、三、四声的 a 缺少单音字（「啊」一字四读，
 * 引擎会固定读成 ā），换成汉字必然读错声调。含这些 token 的条目保留原音轨。
 */
const UNSUPPORTED = new Set(['á', 'ǎ', 'à'])

/** 带调整音节 → 同音常用字，声调由汉字决定。 */
const SYLLABLES = {
  bā: '八', bái: '白', bāi: '掰', bǎn: '板', bān: '搬', bāng: '帮', báo: '薄',
  bāo: '包', bēi: '杯', běn: '本', bēn: '奔', bīn: '宾', bīng: '冰', bō: '波',
  cā: '擦', chá: '茶', chā: '叉', chán: '蝉', cháng: '长', chǐ: '尺', chī: '吃',
  chù: '处', chuán: '船', cì: '刺', cù: '醋', cū: '粗',
  dǎ: '打', dāi: '呆', dān: '单', dāo: '刀', dēng: '灯', dī: '低', diē: '爹',
  dōng: '东', dù: '肚', duī: '堆', dūn: '蹲',
  fá: '罚', fà: '发', fā: '发', fēn: '分', fēng: '风', fú: '服',
  gā: '嘎', gē: '哥', gǔ: '鼓', guā: '瓜',
  hā: '哈', hè: '贺', hú: '壶', hǔ: '虎', huā: '花',
  jí: '急', jì: '记', jǐ: '几', jī: '鸡', jiā: '家', jiě: '姐', jīn: '金',
  jiǔ: '九', jū: '居', jūn: '军',
  kǎo: '考', kè: '课', kē: '科', kǒu: '口', kǔ: '苦',
  lá: '旯', léi: '雷', lí: '梨', liè: '列', lín: '林', líng: '铃', liú: '流',
  lóu: '楼', lù: '路', lǚ: '旅', lüè: '略', lún: '轮',
  mǎ: '马', mā: '妈', mán: '馒', máng: '忙', mén: '门', mō: '摸',
  ná: '拿', ní: '泥', nǚ: '女',
  pá: '爬', pà: '怕', pā: '趴', pái: '排', páo: '袍', pō: '坡',
  qí: '骑', qǐ: '起', qī: '七', qín: '琴', qǔ: '取', qū: '区', qún: '群',
  rè: '热', rì: '日', rú: '如', rù: '入',
  sè: '色', shè: '射', shí: '十', shī: '诗', shú: '熟', shù: '树', sì: '四',
  sù: '速', sū: '苏', tǎ: '塔', tán: '谈', tíng: '亭', tóng: '铜', tù: '兔',
  tún: '屯', wá: '娃', wā: '挖', wǔ: '五',
  xì: '戏', xǐ: '洗', xī: '西', xīn: '新', xǔ: '许', xū: '需', xūn: '熏',
  yá: '牙', yā: '鸭', yè: '叶', yī: '一', yìn: '印', yīng: '鹰', yú: '鱼',
  yuán: '圆', yuè: '月', yún: '云',
  zā: '匝', zè: '仄', zhá: '闸', zhā: '扎', zhǐ: '纸', zhù: '住', zǐ: '紫',
  zū: '租', èr: '二',
  /** 本机语音会把 ōng 按字母念，换成同韵字。 */
  ōng: '嗡',
}

/**
 * 只作为音素示范出现的多字母带调韵母，保留拼音原样：系统语音能把它们
 * 直接读成音节（`án` 与「安」等长），换成汉字反而会带出多余声母。
 * `un` 是“牌子上写着 un”的拼写示范，读字母即可。
 */
const KEEP = new Set([
  'āi', 'āo', 'ān', 'āng', 'ēi', 'ēn', 'ēng', 'ōu', 'īng', 'īn',
  'iē', 'üē', 'án', 'ǖn', 'un', 'ěr', 'ér', 'ng',
])

const TOKEN = /[a-z\u00c0-\u024f\u0300-\u036f]+/g
const unknown = new Set()

function spoken(text) {
  return text.replace(TOKEN, (tok) => {
    if (KEEP.has(tok)) return tok
    if (INITIALS[tok]) return INITIALS[tok]
    if (FINALS[tok]) return FINALS[tok]
    if (VOWELS[tok]) return VOWELS[tok]
    if (SYLLABLES[tok]) return SYLLABLES[tok]
    unknown.add(tok)
    return tok
  })
}

/** 含无法正确合成的韵母（á ǎ à）的条目保留原音轨。 */
function keepOriginal(text) {
  return (text.match(TOKEN) ?? []).some((tok) => UNSUPPORTED.has(tok))
}

function id(text) {
  return createHash('sha1').update(text).digest('hex').slice(0, 16)
}

function readWav(path) {
  const b = fs.readFileSync(path)
  let p = 12
  while (p < b.length - 8) {
    const tag = b.toString('ascii', p, p + 4)
    const size = b.readUInt32LE(p + 4)
    if (tag === 'data') return b.subarray(p + 8, p + 8 + size)
    p += 8 + size + (size % 2)
  }
  throw new Error('no data chunk: ' + path)
}

function wavHeader(dataBytes, rate) {
  const h = Buffer.alloc(44)
  h.write('RIFF', 0)
  h.writeUInt32LE(36 + dataBytes, 4)
  h.write('WAVE', 8)
  h.write('fmt ', 12)
  h.writeUInt32LE(16, 16)
  h.writeUInt16LE(1, 20)
  h.writeUInt16LE(1, 22)
  h.writeUInt32LE(rate, 24)
  h.writeUInt32LE(rate * 2, 28)
  h.writeUInt16LE(2, 32)
  h.writeUInt16LE(16, 34)
  h.write('data', 36)
  h.writeUInt32LE(dataBytes, 40)
  return h
}

/** 合成 → 统一峰值 → 加首尾留白 → 22.05kHz 单声道 AAC。 */
function render(text, out) {
  const aiff = '/tmp/pinyin-say.aiff'
  const wav = '/tmp/pinyin-say.wav'
  execFileSync('say', ['-v', VOICE, '-o', aiff, spoken(text)], { stdio: 'ignore' })
  execFileSync('afconvert', ['-f', 'WAVE', '-d', `LEI16@${RATE}`, '-c', '1', aiff, wav], { stdio: 'ignore' })

  const src = readWav(wav)
  const n = src.length / 2
  const pcm = new Int16Array(n)
  for (let i = 0; i < n; i++) pcm[i] = src.readInt16LE(i * 2)
  let peak = 0
  for (const v of pcm) peak = Math.max(peak, Math.abs(v) / 32768)
  const gain = peak > 0 ? PEAK / peak : 1

  const lead = Math.round(LEAD * RATE)
  const tail = Math.round(TAIL * RATE)
  const outPcm = Buffer.alloc((n + lead + tail) * 2)
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, (pcm[i] / 32768) * gain))
    outPcm.writeInt16LE(Math.round(v * 32767), (i + lead) * 2)
  }
  fs.writeFileSync(wav, Buffer.concat([wavHeader((n + lead + tail) * 2, RATE), outPcm]))
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(BITRATE), '-c', '1', wav, out], { stdio: 'ignore' })
}

const dry = process.argv.includes('--dry')
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
const texts = Object.keys(manifest).sort()
const next = {}
let bytes = 0
const kept = []

for (const text of texts) {
  if (keepOriginal(text)) {
    next[text] = manifest[text]
    kept.push(text)
    if (dry) console.log('[保留原音轨]', JSON.stringify(text))
    continue
  }
  const clip = id(text)
  next[text] = [clip]
  if (dry) {
    console.log(JSON.stringify(text), '→', spoken(text))
    continue
  }
  const out = `${AUDIO_DIR}/${clip}.m4a`
  render(text, out)
  bytes += fs.statSync(out).size
}

if (unknown.size) {
  console.error('未覆盖的 token:', [...unknown].join(' '))
  process.exitCode = 1
}

if (dry) {
  console.log('条目', texts.length, '| 保留原音轨', kept.length)
} else {
  for (const text of kept)
    for (const clip of next[text])
      if (!fs.existsSync(`${AUDIO_DIR}/${clip}.m4a`))
        throw new Error('保留的音轨缺失: ' + clip)
  const keep = new Set(Object.values(next).flat().map((clip) => `${clip}.m4a`))
  for (const f of fs.readdirSync(AUDIO_DIR))
    if (!keep.has(f)) fs.rmSync(`${AUDIO_DIR}/${f}`)
  fs.writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + '\n')
  console.log(
    `生成 ${texts.length - kept.length} 条，保留 ${kept.length} 条原音轨，共 ${(bytes / 1024 / 1024).toFixed(2)}MB`,
  )
}
