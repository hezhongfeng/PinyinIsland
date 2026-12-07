import { levels } from './course'

/**
 * 美术资源映射。全部插画由 ImageGen 生成并压缩到 `public/art`，
 * 风格基线见 `specs/ui-visual/design.md` 第 3 节。
 */

/** 首页整屏海景（竖屏）。 */
export const homeArt = '/art/home.jpg'
/** 靠岸屏整屏庆祝（竖屏）。 */
export const finishArt = '/art/finish.jpg'
/** 终章 5-9 的夜景底图（横向）。 */
export const nightArt = '/art/night.jpg'

/** 岛号 → 关卡场景底图（横向 4:3）。 */
export function islandArt(island: number): string {
  return `/art/island-${island}.jpg`
}

/** 岛号 → 首页海图上的岛屿小图。 */
export function isletArt(island: number): string {
  return `/art/islet-${island}.jpg`
}

export type TurtleMood = 'idle' | 'talk' | 'happy' | 'deaf' | 'point'

/** 海龟五态。`point-home` 复用 `point` 并叠加小房子气泡。 */
export const turtleArt: Record<TurtleMood, string> = {
  idle: '/art/turtle-idle.jpg',
  talk: '/art/turtle-talk.jpg',
  happy: '/art/turtle-happy.jpg',
  deaf: '/art/turtle-deaf.jpg',
  point: '/art/turtle-point.jpg',
}

/**
 * 灯塔城（岛 5）的实物选项 → 图片键。
 * 可数、形状与颜色类（手指、珠子、圆形、紫色…）不走图片，由 `OptionArt` 绘制，
 * 因为生成图无法保证数量与形状精确。
 */
const optionKeys: Record<string, string> = {
  马: 'horse',
  鹿: 'deer',
  包: 'bag',
  杯: 'cup',
  鱼: 'fish',
  纸: 'paper',
  尺: 'ruler',
  太阳: 'sun',
  月亮: 'moon',
  狮子: 'lion',
  云朵: 'cloud',
  雨滴: 'raindrop',
  鹰: 'eagle',
  星星: 'star',
  船: 'boat',
  车: 'car',
  吃饭: 'eat',
  洗手: 'wash',
  盖印章: 'stamp',
  撕纸: 'tear',
}

/** 走图片的选项值。 */
export const picturedOptions = Object.keys(optionKeys)

/**
 * 由 `OptionArt` 绘制的值：数量、形状与颜色必须精确，生成图不可控，所以不走图片。
 */
export const drawnOptions = new Set([
  '一根手指',
  '四根手指',
  '五根手指',
  '仙人掌的一根刺',
  '一片叶',
  '叶子',
  '花朵',
  '果实',
  '圆形',
  '方形',
  '三角形',
  '紫色色块',
  '绿色色块',
  '十颗珠子',
  '一颗珠子',
])

/** 选项值 → 图片地址；非实物选项返回 `undefined`。 */
export function optionArt(value: string): string | undefined {
  const key = optionKeys[value]
  return key ? `/art/options/${key}.jpg` : undefined
}

/** 某座岛的离线包需要的图片：场景底图 + 该岛关卡实际用到的选项图。 */
export function islandArtUrls(island: number): string[] {
  const urls = new Set<string>([islandArt(island)])
  if (island === 5) urls.add(nightArt)
  for (const level of levels.filter((l) => l.island === island))
    for (const question of level.questions)
      for (const option of question.options) {
        const url = optionArt(option)
        if (url) urls.add(url)
      }
  return [...urls].sort()
}
