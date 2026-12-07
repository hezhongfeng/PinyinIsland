/**
 * 重新生成全部音轨。
 *
 * 两个后端：
 *   --provider=local   本机中文语音 Tingting（默认）。拼音先换成同音汉字，离线可用，
 *                      但 `á/ǎ/à` 没有单音字，含它们的条目保留原音轨。
 *   --provider=baidu   百度短文本在线合成 + SSML `<phoneme py="a2">`。声调由数字决定，
 *                      所有条目都能正确表达，音色更自然，消耗免费额度（个人 5 万次）。
 *
 * 用法：
 *   node scripts/build-audio.mjs --dry                    只检查文案与 SSML，不写文件
 *   node scripts/build-audio.mjs                          本地重新生成
 *   node scripts/build-audio.mjs --provider=baidu         用百度重新生成（需 .env 密钥）
 */
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  needsOriginal,
  spokenByHanzi,
  ssmlByPhoneme,
} from './pinyin.mjs'
import { loadEnv, synthesize, GAP } from './tts-baidu.mjs'

loadEnv()

const AUDIO_DIR = 'public/audio'
const MANIFEST = 'src/data/audio.json'
const VOICE = 'Tingting'
const BITRATE = 48000
const PEAK = 0.89 // 约 -1 dBFS
const LEAD = 0.03 // 前留白，秒
const TAIL = 0.06 // 后留白，秒
/** 百度：使用 SSML 时合成字符不得超过 150（含标签本身）。 */
const SSML_LIMIT = 145

const provider =
  process.argv.find((a) => a.startsWith('--provider='))?.split('=')[1] ?? 'local'
if (!['local', 'baidu'].includes(provider))
  throw new Error('--provider 只能是 local 或 baidu')

const unknown = new Set()

function clipId(source) {
  return createHash('sha1').update(`${provider}:${source}`).digest('hex').slice(0, 16)
}

/** 解析 WAV：返回 PCM 数据与采样率。 */
function readWav(path) {
  const b = fs.readFileSync(path)
  let p = 12
  let rate = 22050
  while (p < b.length - 8) {
    const tag = b.toString('ascii', p, p + 4)
    const size = b.readUInt32LE(p + 4)
    if (tag === 'fmt ') rate = b.readUInt32LE(p + 12)
    if (tag === 'data') return { data: b.subarray(p + 8, p + 8 + size), rate }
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

/** 统一峰值 → 加首尾留白 → 单声道 AAC。 */
function shape(wavPath, out) {
  const { data, rate } = readWav(wavPath)
  const n = data.length / 2
  const pcm = new Int16Array(n)
  for (let i = 0; i < n; i++) pcm[i] = data.readInt16LE(i * 2)
  let peak = 0
  for (const v of pcm) peak = Math.max(peak, Math.abs(v) / 32768)
  const gain = peak > 0 ? PEAK / peak : 1

  const lead = Math.round(LEAD * rate)
  const tail = Math.round(TAIL * rate)
  const outPcm = Buffer.alloc((n + lead + tail) * 2)
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, (pcm[i] / 32768) * gain))
    outPcm.writeInt16LE(Math.round(v * 32767), (i + lead) * 2)
  }
  fs.writeFileSync(wavPath, Buffer.concat([wavHeader((n + lead + tail) * 2, rate), outPcm]))
  execFileSync(
    'afconvert',
    ['-f', 'm4af', '-d', 'aac', '-b', String(BITRATE), '-c', '1', wavPath, out],
    { stdio: 'ignore' },
  )
}

/** 本机合成：拼音换汉字后交给 say。 */
function renderLocal(text, out) {
  const { spoken, unknown: missing } = spokenByHanzi(text)
  for (const token of missing) unknown.add(token)
  const aiff = '/tmp/pinyin-say.aiff'
  const wav = '/tmp/pinyin-say.wav'
  execFileSync('say', ['-v', VOICE, '-o', aiff, spoken], { stdio: 'ignore' })
  execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16', '-c', '1', aiff, wav], {
    stdio: 'ignore',
  })
  shape(wav, out)
}

/** 按标点把长句切成 SSML 不超过上限的片段，逐段合成。 */
function chunkForSsml(text) {
  const pieces = text.match(/[^，。、；：！？]+[，。、；：！？]?/g) ?? [text]
  const chunks = []
  let current = ''
  for (const piece of pieces) {
    const next = current + piece
    if (current && ssmlByPhoneme(next).ssml.length > SSML_LIMIT) {
      chunks.push(current)
      current = piece
    } else {
      current = next
    }
  }
  if (current) chunks.push(current)
  return chunks
}

async function renderBaidu(text, outPathOf) {
  const chunks = chunkForSsml(text)
  const ids = []
  for (const chunk of chunks) {
    const { ssml, unknown: missing } = ssmlByPhoneme(chunk)
    for (const token of missing) unknown.add(token)
    const id = clipId(chunk)
    ids.push(id)
    const mp3 = `/tmp/pinyin-baidu.mp3`
    const wav = `/tmp/pinyin-baidu.wav`
    fs.writeFileSync(mp3, await synthesize(ssml))
    execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16', '-c', '1', mp3, wav], {
      stdio: 'ignore',
    })
    shape(wav, outPathOf(id))
  }
  return ids
}

const dry = process.argv.includes('--dry')
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
const texts = Object.keys(manifest).sort()
const next = {}
const kept = []
let bytes = 0
let calls = 0

for (const [index, text] of texts.entries()) {
  if (provider === 'local' && needsOriginal(text)) {
    next[text] = manifest[text]
    kept.push(text)
    if (dry) console.log('[保留原音轨]', JSON.stringify(text))
    continue
  }

  if (dry) {
    if (provider === 'baidu') {
      const chunks = chunkForSsml(text)
      calls += chunks.length
      console.log(JSON.stringify(text), `→ ${chunks.length} 段`)
      for (const chunk of chunks) console.log('   ', ssmlByPhoneme(chunk).ssml)
    } else {
      console.log(JSON.stringify(text), '→', spokenByHanzi(text).spoken)
    }
    continue
  }

  if (provider === 'baidu') {
    next[text] = await renderBaidu(text, (id) => `${AUDIO_DIR}/${id}.m4a`)
    calls += next[text].length
    if (index < texts.length - 1) await new Promise((r) => setTimeout(r, GAP))
  } else {
    const id = clipId(text)
    next[text] = [id]
    renderLocal(text, `${AUDIO_DIR}/${id}.m4a`)
  }
  for (const id of next[text]) {
    const file = `${AUDIO_DIR}/${id}.m4a`
    if (fs.existsSync(file)) bytes += fs.statSync(file).size
  }
}

if (unknown.size) {
  console.error('未覆盖的 token:', [...unknown].join(' '))
  process.exitCode = 1
}

if (dry) {
  console.log(
    `条目 ${texts.length} | 保留原音轨 ${kept.length} | 预计调用 ${calls} 次`,
  )
} else {
  const keep = new Set(Object.values(next).flat().map((id) => `${id}.m4a`))
  for (const f of fs.readdirSync(AUDIO_DIR)) if (!keep.has(f)) fs.rmSync(`${AUDIO_DIR}/${f}`)
  fs.writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + '\n')
  console.log(
    `生成 ${texts.length - kept.length} 条（${calls} 次调用），保留 ${kept.length} 条原音轨，共 ${(bytes / 1024 / 1024).toFixed(2)}MB`,
  )
}
