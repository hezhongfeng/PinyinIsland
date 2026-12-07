/**
 * 拼音 token 对照表与转换工具，供 scripts/build-audio.mjs 的各合成后端共用。
 *
 * 两套表示：
 * - 汉字：本地 `say` 只能读汉字，拼音直接喂进去会被当字母念；
 * - 数字调拼音：云端 SSML（百度 `<phoneme py="a2">`、腾讯 `<phoneme alphabet="py">`）
 *   只认「无声调拼写 + 1~5 数字」，其中 5 为轻声。
 */

/** 拼音 token：小写字母、ü，以及 Latin-1 / Latin Extended 的带调字母。 */
export const TOKEN = /[a-z\u00c0-\u024f\u0300-\u036f]+/g

/** 声母呼读音，单独出现时按教学念法读，避免读成英文字母。 */
export const INITIALS = {
  b: '玻', p: '坡', m: '摸', f: '佛', d: '得', t: '特', n: '讷', l: '勒',
  g: '哥', k: '科', h: '喝', j: '基', q: '欺', x: '希', zh: '知', ch: '吃',
  sh: '诗', r: '日', z: '资', c: '雌', s: '思', y: '衣', w: '乌',
}

/** 声母呼读音对应的数字调拼音。 */
export const INITIAL_PY = {
  b: 'bo1', p: 'po1', m: 'mo1', f: 'fo2', d: 'de2', t: 'te4', n: 'ne4', l: 'le4',
  g: 'ge1', k: 'ke1', h: 'he1', j: 'ji1', q: 'qi1', x: 'xi1', zh: 'zhi1',
  ch: 'chi1', sh: 'shi1', r: 'ri4', z: 'zi1', c: 'ci1', s: 'si1', y: 'yi1', w: 'wu1',
}

/** 单韵母字母，出现在拼读示范里时按韵母念法读。 */
export const FINALS = { i: '衣', u: '乌', ü: '迂' }

/** 单韵母字母对应的数字调拼音。 */
export const FINAL_PY = { i: 'yi1', u: 'wu1', ü: 'yu1' }

/**
 * 单字母带调韵母：本地语音会把它们当字母名（`ā á ǎ à` 时长完全相同），
 * 必须换成同韵同调的汉字。
 */
export const VOWELS = {
  ā: '阿', ē: '婀', é: '鹅', ě: '恶', è: '饿',
  ī: '衣', í: '移', ǐ: '椅', ì: '意',
  ō: '喔', ó: '哦', ǒ: '我', ò: '哦',
  ū: '乌', ú: '无', ǔ: '五', ù: '雾',
  ǖ: '迂', ǘ: '鱼', ǚ: '雨', ǜ: '玉',
}

/** 带调整音节 → 同音常用字，声调由汉字决定。 */
export const SYLLABLES = {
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
  /** 本地语音会把 ōng 按字母念，换成同韵字。 */
  ōng: '嗡',
}

/** 只作为音素示范出现的多字母带调韵母对应的占位汉字（云端注音时用作载体）。 */
export const FINAL_HANZI = {
  āi: '哎', āo: '凹', ān: '安', āng: '肮', ēi: '诶', ēn: '恩', ēng: '鞥',
  ōu: '欧', ōng: '翁', īng: '鹰', īn: '因', iē: '耶', üē: '约', án: '安',
  ǖn: '晕', ěr: '耳', ér: '儿',
}

/**
 * 本地语音能直接读成音节的多字母带调韵母，保留拼音原样；
 * `un` 是“牌子上写着 un”的拼写示范，读字母即可。
 */
export const KEEP = new Set([
  'āi', 'āo', 'ān', 'āng', 'ēi', 'ēn', 'ēng', 'ōu', 'īng', 'īn',
  'iē', 'üē', 'án', 'ǖn', 'un', 'ěr', 'ér', 'ng',
])

/** 本地语音无法正确复现的韵母：二三声的 a 没有单音字（「啊」固定读 ā）。 */
export const UNSUPPORTED = new Set(['á', 'ǎ', 'à'])

/** 拼写示范里按字母读的 token，云端不注音也不报未知。 */
const ALLOW_PLAIN = new Set(['un', 'ng'])

/** 带调字母 → [无声调拼写, 声调]。ü 在数字调拼音里写 v。 */
const TONE = {
  ā: ['a', 1], á: ['a', 2], ǎ: ['a', 3], à: ['a', 4],
  ē: ['e', 1], é: ['e', 2], ě: ['e', 3], è: ['e', 4],
  ī: ['i', 1], í: ['i', 2], ǐ: ['i', 3], ì: ['i', 4],
  ō: ['o', 1], ó: ['o', 2], ǒ: ['o', 3], ò: ['o', 4],
  ū: ['u', 1], ú: ['u', 2], ǔ: ['u', 3], ù: ['u', 4],
  ǖ: ['v', 1], ǘ: ['v', 2], ǚ: ['v', 3], ǜ: ['v', 4],
}

/** token 对应的数字调拼音；没有声调标记（如 `un`、`ng`）返回 null。 */
export function pinyinDigits(token) {
  for (const ch of token) {
    const tone = TONE[ch]
    if (!tone) continue
    const base = token.replace(ch, tone[0]).normalize('NFC')
    return base + tone[1]
  }
  return null
}

/** token 对应的汉字；未知返回 undefined。 */
export function hanzi(token) {
  return (
    INITIALS[token] ?? FINALS[token] ?? VOWELS[token] ?? SYLLABLES[token] ?? FINAL_HANZI[token]
  )
}

/** 本地后端：整句转成汉字文案。 */
export function spokenByHanzi(text) {
  const unknown = new Set()
  const spoken = text.replace(TOKEN, (token) => {
    if (KEEP.has(token)) return token
    const word = hanzi(token)
    if (word) return word
    unknown.add(token)
    return token
  })
  return { spoken, unknown }
}

/** 含本地语音无法正确合成的韵母（á ǎ à）的条目。 */
export function needsOriginal(text) {
  return (text.match(TOKEN) ?? []).some((token) => UNSUPPORTED.has(token))
}

/**
 * 云端后端：把每个拼音 token 包成 `<phoneme py="...">字</phoneme>`，
 * 声调由数字决定，因此 `á/ǎ/à` 也能精确表达。
 * 二三声的 a 没有对应汉字，用「阿」当载体，读音完全由 py 覆盖。
 */
export function ssmlByPhoneme(text) {
  const unknown = new Set()
  const body = text.replace(TOKEN, (token) => {
    const py = INITIAL_PY[token] ?? FINAL_PY[token] ?? pinyinDigits(token)
    const carrier = hanzi(token) ?? (py ? '阿' : null)
    if (!carrier || !py) {
      // `un`、`ng` 是“牌子上写着 …”的拼写示范，按字母读即可。
      if (!ALLOW_PLAIN.has(token)) unknown.add(token)
      return escapeXml(token)
    }
    return `<phoneme py="${py}">${carrier}</phoneme>`
  })
  return { ssml: `<speak>${body}</speak>`, unknown }
}

export function escapeXml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
