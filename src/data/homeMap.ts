/**
 * 首页海图上五座岛标记的位置，坐标是相对「码头之上的海图区域」的百分比，
 * 所以任何屏高下岛屿都不会被码头（海龟与出发键）压住。
 * 底图 `art/home.jpg` 的海面在整屏 39%–83% 高度之间，岛屿都落在这条带里。
 */
export interface IsletSpot {
  island: number
  /** 距左边的百分比。 */
  x: number
  /** 距海图区域顶部的百分比。 */
  y: number
}

export const islets: IsletSpot[] = [
  { island: 1, x: 26, y: 86 },
  { island: 2, x: 68, y: 79 },
  { island: 3, x: 30, y: 72 },
  { island: 4, x: 70, y: 65 },
  { island: 5, x: 38, y: 58 },
]
