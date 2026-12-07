/**
 * 百度短文本在线合成（REST）薄封装。
 *
 * 文档：https://ai.baidu.com/ai-doc/SPEECH/Gk38y8lzk
 * SSML：https://ai.baidu.com/ai-doc/SPEECH/hms4o443s
 *
 * 环境变量（写在项目根目录 .env，已被 gitignore）：
 *   BAIDU_API_KEY      应用的 API Key
 *   BAIDU_SECRET_KEY   应用的 Secret Key
 *   BAIDU_TTS_PER      发音人，默认 0（度小美）
 *   BAIDU_TTS_SPD      语速 0~15，默认 4
 */
import fs from 'node:fs'
import path from 'node:path'

const TOKEN_URL = 'https://aip.baidubce.com/oauth/2.0/token'
const TTS_URL = 'https://tsn.baidu.com/text2audio'
const TOKEN_CACHE = '/tmp/pinyin-island-baidu-token.json'
const CUID = 'pinyin-island'
/** 免费额度默认 2 QPS，逐条合成时按 600ms 间隔放慢，避免 3305/18 限流。 */
const GAP = 600

export function loadEnv() {
  const file = path.resolve('.env')
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

async function fetchToken(apiKey, secretKey) {
  if (fs.existsSync(TOKEN_CACHE)) {
    const cached = JSON.parse(fs.readFileSync(TOKEN_CACHE, 'utf8'))
    if (cached.expires > Date.now() + 60_000) return cached.token
  }
  const url = `${TOKEN_URL}?grant_type=client_credentials&client_id=${encodeURIComponent(apiKey)}&client_secret=${encodeURIComponent(secretKey)}`
  const res = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(20_000) })
  const data = await res.json()
  if (!data.access_token)
    throw new Error(`获取百度 token 失败: ${data.error ?? ''} ${data.error_description ?? ''}`)
  fs.writeFileSync(
    TOKEN_CACHE,
    JSON.stringify({ token: data.access_token, expires: Date.now() + data.expires_in * 1000 }),
  )
  return data.access_token
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * 合成一段 SSML，返回 mp3 字节。
 * 同一条音轨要多次合成时请复用 token：本函数内部有缓存。
 */
export async function synthesize(ssml) {
  const apiKey = process.env.BAIDU_API_KEY
  const secretKey = process.env.BAIDU_SECRET_KEY
  if (!apiKey || !secretKey)
    throw new Error('缺少 BAIDU_API_KEY / BAIDU_SECRET_KEY，请写入项目根目录 .env')

  const per = process.env.BAIDU_TTS_PER ?? '0'
  const spd = process.env.BAIDU_TTS_SPD ?? '4'

  for (let attempt = 0; attempt < 4; attempt++) {
    const token = await fetchToken(apiKey, secretKey)
    const body = new URLSearchParams({
      tex: ssml,
      tok: token,
      cuid: CUID,
      ctp: '1',
      lan: 'zh',
      spd,
      pit: '5',
      vol: '5',
      per,
      aue: '3', // mp3，带文件头，交给 afconvert 解码
      xml: '1', // 必须传，否则标签会被原样念出来
    })
    const res = await fetch(TTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(30_000),
    })
    const type = res.headers.get('content-type') ?? ''
    if (type.startsWith('audio')) return Buffer.from(await res.arrayBuffer())

    const err = await res.json().catch(() => ({}))
    // 3302 token 失效；3305 / 18 为 QPS 超限。前者清缓存，二者都退避重试。
    if (err.err_no === 3302) fs.rmSync(TOKEN_CACHE, { force: true })
    if ([3302, 3305, 18].includes(err.err_no)) {
      await sleep(GAP * (attempt + 2))
      continue
    }
    throw new Error(`百度合成失败 ${err.err_no}: ${err.err_msg ?? ''}`)
  }
  throw new Error('百度合成重试仍失败')
}

export { GAP }
