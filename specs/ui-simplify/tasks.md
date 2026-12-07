# 实施计划 · 界面简化

- [x] 1. 样式与图形基座
  - 重写 `main.css`：设计 token、全屏四屏布局、按压态、减少动态
  - 新增 `AppIcon`、`GraphicButton`、`RouteShape`、`VoyageTrack`、`SpeakerButton`
  - _需求: 1, 10, 11_

- [x] 2. 海龟与长按
  - `TurtleGuide` 五种表情：idle / talk / happy / deaf / point-home
  - `useLongPress`：3 秒触发、中途取消、键盘长按、吞掉后续 click
  - _需求: 3, 11_

- [x] 3. 首页与出发
  - `HomeView`：全屏海图 + 出发键 + 长按海龟入口
  - `useDepart`：复习插入、下关解析、离线拦截、复习后续主线
  - 路由 `harbor` → `home`；`App.vue` 删除 masthead
  - _需求: 1, 2, 3, 8, 12_

- [x] 4. 三屏教学
  - `LessonView` 示范 / 练习 / 靠岸三屏，零文字
  - `LessonScene`：三格进度、奖励气泡、岛 5 可点路牌
  - `AnswerTile`：删除汉字兜底，四声接 `RouteShape`，`四根手指` 用图片
  - _需求: 1, 5, 6, 7, 9, 12_

- [x] 5. 家长页
  - 吸收关卡列表、重玩、主线/试玩切换、进度概览
  - _需求: 4_

- [x] 6. 异常与离线
  - 音频失败 → `deaf` 表情 + 喇叭脉冲；缺包 → `point-home` + 首页键脉冲
  - 不跳页、不显示文字、保留题目与记录
  - _需求: 9_

- [x] 7. 测试、清理与文档
  - `depart.spec.ts`、`longpress.spec.ts`、`answer-tile.spec.ts`
  - 删除 `HarborView.vue`，更新 `docs/ui-design.md`、`docs/development.md`
  - 跑 `pnpm test:unit --run` 与 `pnpm build`
  - _需求: 全部_
