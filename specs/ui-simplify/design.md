# 技术方案设计 · 界面简化（面向 5 岁不识字儿童）

对应需求：[`requirements.md`](./requirements.md)

## 1. 概览

把现有 3 个路由页面改为"4 屏孩子界面 + 1 个家长页"：孩子界面全屏、不滚动、零汉字，靠语音与图形驱动；家长页承接原首页与弹层里的全部文字功能。

不改数据层：题目、选项、判定、航行状态、音频清单、离线包机制全部沿用。改动集中在视图层与样式层，另加 2 个 composable 和 3 个图形组件。

## 2. 技术栈与约束

- 保持 Vue 3 + TypeScript + Pinia + vue-router（hash 模式）+ Vite，不引入新依赖。
- 图形一律用内联 SVG 与 CSS，不新增图片依赖；现有 `public/*.jpg`、emoji 仅作占位。
- 拼音字体保持现有 `Century Gothic / Futura` 栈（单层 a、g），不退化为系统黑体。
- PWA 外壳不变：`sw.js` 由 `scripts/build-worker.mjs` 生成，`useIslandPacks` 的缓存键与 `/ready` 标记不变。

## 3. 信息架构与路由

```mermaid
flowchart LR
  H[home 首页<br/>海图+出发键] -->|点出发| R{当天有复习题?}
  R -->|有| V[复习题<br/>最多2道]
  V --> P[主线当前关]
  R -->|无| P
  P -->|靠岸| H
  H -.->|长按海龟3秒| G[parent 家长页]
  G -->|返回| H
```

路由保持 3 条，只改首页组件名：

| 路径 | 名称 | 组件 | 说明 |
| --- | --- | --- | --- |
| `/` | `home` | `HomeView.vue` | 取代 `HarborView.vue` |
| `/play` | `play` | `LessonView.vue` | 内部含示范/练习/靠岸三屏 |
| `/parent` | `parent` | `ParentView.vue` | 长按进入，直接访问也允许 |

`App.vue` 不再渲染全局 `masthead`，只保留 `<RouterView />`；家长页自带页头与返回按钮。

## 4. 组件结构

```mermaid
flowchart TD
  App --> HomeView
  App --> LessonView
  App --> ParentView

  HomeView --> TurtleGuide
  HomeView --> GraphicButton
  HomeView --> VoyageTrack

  LessonView --> LessonScene
  LessonView --> SpeakerButton
  LessonView --> AnswerTile
  LessonView --> RouteShape
  LessonView --> TurtleGuide
  LessonView --> GraphicButton

  LessonScene --> VoyageTrack
  LessonScene --> RouteShape
  ParentView --> AppIcon
```

### 新增文件

| 文件 | 职责 |
| --- | --- |
| `src/views/HomeView.vue` | 全屏海图 + 出发键 + 海龟（长按入口） |
| `src/components/TurtleGuide.vue` | 内联 SVG 海龟，`mood`: `idle` / `talk` / `happy` / `deaf` / `point-home` |
| `src/components/GraphicButton.vue` | 统一大图形按钮：圆形/胶囊、48px+ 触控、按压态、`aria-label` |
| `src/components/SpeakerButton.vue` | 喇叭按钮，含 `playing` 脉冲与 `failed` 高亮 |
| `src/components/VoyageTrack.vue` | 三格航线与船位，替代 10px 圆点 |
| `src/components/RouteShape.vue` | 四声轨迹 SVG：平/升/降/降再升 |
| `src/components/AppIcon.vue` | 内联 SVG 图标集：`speaker` `play` `arrow` `home` `sign` `lamp` `stamp` |
| `src/composables/useDepart.ts` | 出发逻辑：复习插入、下关解析、离线拦截 |
| `src/composables/useLongPress.ts` | 3 秒长按、进度值、取消、键盘长按 |

### 修改文件

| 文件 | 改动 |
| --- | --- |
| `src/App.vue` | 删除 `masthead` 与"家长中心"链接 |
| `src/views/HarborView.vue` | 删除，功能拆到 `HomeView` 与 `ParentView` |
| `src/views/LessonView.vue` | 三屏模板与交互重写，去掉顶部导航与文字层 |
| `src/views/ParentView.vue` | 吸收关卡列表、模式切换、进度概览 |
| `src/components/AnswerTile.vue` | 去掉汉字兜底与抽象字符，接 `RouteShape` |
| `src/components/LessonScene.vue` | 接 `VoyageTrack`、四声 SVG、奖励态 |
| `src/router/index.ts` | `harbor` → `home`，换组件 |
| `src/assets/main.css` | 设计 token、全屏 grid、儿童风格、按压态 |
| `index.html` | `theme-color` 改为新天空色 |
| `docs/ui-design.md` | 同步新结构与配色 |

## 5. 关键设计

### 5.1 孩子界面外壳

`.screen` 统一为：

```css
height: 100vh; height: 100dvh;
overflow: hidden;
display: grid;
grid-template-rows: auto minmax(0, 1fr) auto;
padding: env(safe-area-inset-top) env(safe-area-inset-right)
  env(safe-area-inset-bottom) env(safe-area-inset-left);
```

家长页例外：`min-height: 100dvh; overflow-y: auto; overscroll-behavior: contain;`。孩子界面 `html, body { overflow: hidden; }` 由路由 class 控制，避免家长页无法滚动。

### 5.2 出发逻辑

`useDepart.ts` 从 `HarborView.vue:27-60` 抽出，返回：

```ts
useDepart(): {
  pending: ComputedRef<boolean>
  depart(): 'review' | 'level' | 'blocked'
  continueMain(): 'level' | 'blocked'
}
```

- `available()`：在线 `[1..5]`，离线取 `useIslandPacks().ready`。
- `depart()`：若有进行中关卡或当天已复习或无复习题 → 直接 `store.begin(store.next.id)`；否则 `store.review(store.reviewStops(available()))` 并返回 `review`。
- `blocked`：离线且目标岛未下载，或 `store.next` 不存在（终章）。
- `continueMain()`：复习结束调用；`store.begin(store.next.id)` 会清掉 `extra`，回到主线断点。

首页只处理返回值和跳转，不出现任何文字提示。

### 5.3 长按海龟 3 秒

`useLongPress.ts`：

- `pointerdown` 记录起点并启动 `setInterval(50ms)` 累计进度；`pointerup/pointercancel/pointerleave/blur/visibilitychange` 取消。
- 进度通过 CSS 变量 `--hold: 0..1` 驱动海龟周围的 `conic-gradient` 圆环，无汉字。
- 触发后置 `suppressClick` 标记，吞掉随后的 `click`，防止误跳转。
- 键盘等价操作：聚焦海龟后按住 `Enter`/`Space` 3 秒同样触发（保留无障碍替代路径）。
- 海龟加 `user-select: none`、`-webkit-touch-callout: none`、`@contextmenu.prevent`，避免 iOS 长按选中与系统菜单。
- 海龟是 `<button>`，`aria-label="长按三秒打开家长中心"`（`aria-label` 不进可视界面，不违反零汉字）。

### 5.4 示范屏

- 进入 `/play` 且 `run.phase === 'demo'`：自动 `speak(lesson.demo)`；海龟 `mood='talk'`（`voice.playing` 驱动）。
- 示范牌：岛 1/2 显示拼音，岛 3 显示 `声母 + 韵母`，岛 5 显示图片；点击 `sample(i)`。
- 唯一主操作：`GraphicButton` 的 `play` 图标，点击 `start()`。
- 岛 1 保留口型示意（`mouth-demo`），由 `data-vowel` 驱动。

### 5.5 练习屏

布局三行：场景(含进度) / 控制行(喇叭) / 答案区(两列等宽)。左上角固定一个 48px 的 `home` 图形按钮，与答案区距离 ≥ 24px。

- 喇叭：`prompt()`（现有行为：岛 1–4 重播题音，岛 5 重播指令）。
- 岛 5 提示改由场景内的**路牌**承担：路牌是场景中的可点区域，点它播放 `question.target`（原"听提示"按钮的功能），`aria-label="听路牌"`。这样控制行仍只有喇叭一个按钮。
- 题音播放完成前答案牌 `disabled`，保持现有 `ready/busy` 守卫。
- 返回首页：`router.push('/')`，不弹确认（本题状态已在 store 中保存）。

### 5.6 靠岸屏

- 整屏庆祝：灯光/印章/船靠岸，海龟 `mood='happy'`，播 `lesson.finish` 与奖励音效。
- 出口两个图形按钮：`arrow`（下一站）、`home`（回首页）。终章与复习结束只显示 `home`，复习结束的 `home` 点击时先 `continueMain()`。
- 渲染前先调用 `finishQuestion()` 的现有结算，保证动画期间连点只结算一次。

### 5.7 图形系统（零汉字的关键）

现有 `AnswerTile.vue:4-48` 用汉字映射 emoji，并直接输出 `⟶ ↗ ↘ ﹀`。改造：

1. **岛 5 选项是汉字词**（如"马""一根手指""紫色色块"），必须全部走图片/图形分支：`pictures` 表已覆盖 6 个实拍图，其余用 `glyphs` 的 emoji 或 CSS 图形（珠子、色块）。删除 `:art` 的汉字兜底，改为缺图时显示问号占位并记录告警。
2. **`四根手指` 当前映射为汉字"四"**（`AnswerTile.vue:32`），改为 `four.jpg`。
3. **四声**（`平/升/降/降再升`）改由 `RouteShape.vue` 绘制 SVG 轨迹，用于答案牌与场景奖励，不再输出字符。
4. 其余 emoji（🐎🦌…）作为占位保留，待正式美术替换；`aria-label` 仍用中文词，辅助技术可读。

### 5.8 进度与反馈

- `VoyageTrack`：三格航线 + 船 SVG，`step` 0→3 位移；不再有 `buoys i` 圆点（`main.css:341-355`）。
- 答对：`state='celebrate'` → 金色径向闪一次（`opacity` + `transform`）、灯亮、船前进一格、海龟跳一下；随后播 `target`，再播 `叮`。
- 答错：对应牌 `shake` 2 次，播放哪个音就点亮哪块牌（沿用 `feedback` 状态）。
- `prefers-reduced-motion: reduce`：去掉 `shake`/闪光/跳动，只保留静态高亮与最终船位。
- 所有动画只动 `transform`/`opacity`，不使用 `transition: all`。

### 5.9 语音映射

| 触发 | 播放内容 | 说明 |
| --- | --- | --- |
| 进入示范屏 | `lesson.demo` | 首关前加"我们一起送小船回家吧！" |
| 点示范牌 | `question.target` | 岛 5 为读音 |
| 点开始 / 换题 | 岛 1–4：`instruction` + `target`；岛 5：`instruction` | 沿用 `prompt(full)` |
| 点喇叭 | 岛 1–4：`target`；岛 5：`instruction` | 不播文字提示 |
| 答错 | `feedback[0]` → `target` → `再选一次。` | 岛 5 首次错播"再看看这块路牌。" |
| 点路牌（岛 5） | `question.target` | 原"听提示" |
| 靠岸 | `lesson.finish` + `叮` | `store.data.sound` 控制音效 |

异常不新增录音：`voice.failed` 只驱动海龟 `mood='deaf'` 与喇叭脉冲。

### 5.10 异常与离线

- **音频失败**：保留当前题，喇叭键脉冲 + 海龟 `deaf`，孩子可再点；不显示文字（删除 `LessonView.vue:261-263`）。
- **离线缺包**：`depart()` 返回 `blocked` → 首页海龟 `point-home`，出发键保持可点但不跳转；`LessonView.next()` 同样判断，显示 `home` 键脉冲，不显示文字。
- **家长页**：仍用文字说明异常与处理方式（"声音还没准备好""这座岛还没下载"）。

### 5.11 家长页

- 页头：标题 + `返回孩子界面` 文字按钮。
- 分区：进度概览（主线/试玩、已完成数、印章）→ 路线切换 → 按岛分组的关卡列表（已完成/当前/未解锁，点已完成即 `store.begin(id)` 重玩）→ 学习记录 → 声音开关 → 离线下载。
- 关卡列表由原 `HarborView` 的 `dialog` 内容搬入，去掉弹层，改成直接可点的行。
- 长按以外的直接访问路径保留，便于家长用链接打开。

### 5.12 样式体系

`main.css` 改为 token + 分区：

```css
:root {
  --sky: #7fd8ff;
  --sea: #2fb5c9;
  --sand: #ffe9b8;
  --sun: #ffc93c;
  --coral: #ff7a59;
  --ink: #14343f;
  --card: #fffdf5;
  --r-lg: 28px;
  --r-md: 20px;
  --tap: 48px;
  --shadow: 0 6px 0 rgb(20 52 63 / 18%);
}
```

- 去掉 1px 细边框与低饱和墨绿；改用大色块、大圆角、实心描边（3px `--ink`）。
- 按压态：`button:active { transform: translateY(3px); box-shadow: none; }`，`prefers-reduced-motion` 下关闭。
- 拼音字号 `clamp(56px, 15vw, 76px)`；答案牌 `min-height: clamp(88px, 15vh, 112px)`。
- 断点：`@media (max-width: 360px)` 缩场景与字号；`@media (max-height: 700px)` 场景降到 120px；横屏只压缩场景，答案牌保持并排。
- 焦点：保留 `:focus-visible`，颜色改 `--coral`。

## 6. 数据与状态

- `src/stores/voyage.ts` 不新增字段、不改 key（`pinyin-island:1`），存档直接兼容。
- `useDepart` 只做派生与调用现有 action（`begin` / `review` / `reviewStops`）。
- `chart.extra`（复习 run）沿用现有机制：复习结束 `store.begin(next.id)` 时清空。
- 首页需要的 `available()` 依赖 `navigator.onLine` + `useIslandPacks().ready`，与现逻辑一致。

## 7. 边界与错误处理

| 场景 | 处理 |
| --- | --- |
| 首次打开无存档 | 直接进首页；点出发进 1-1（无单独欢迎页） |
| 终章后无 `next` | 出发键改为从当前路线首关重玩（`kind='replay'`，不动主线断点）；家长页可任选关卡 |
| 离线且目标岛未下载 | `blocked`，海龟 `point-home`，不跳转、不显示文字 |
| 音频缺失/播放失败 | 海龟 `deaf` + 喇叭脉冲，保留题目与记录 |
| 长按中途滑动/切后台 | 取消计时，不进入家长页 |
| 答对动画中连点 | `busy` 守卫 + store 结算幂等 |
| 复习中退出再进 | `extra` 已持久化，回到原题 |

## 8. 测试策略

**单元测试（vitest）**

- `src/__tests__/depart.spec.ts`：无复习题时直接进关；当天首次且有复习题时返回 `review`；当天第二次不再复习；离线缺包返回 `blocked`；复习后 `continueMain()` 回到主线断点。
- `src/__tests__/longpress.spec.ts`：2.9s 不触发、3.0s 触发、中途 `pointerup` 取消、触发后 click 被吞掉。
- `src/__tests__/answer-tile.spec.ts`：岛 5 全部 35 个选项值都不渲染汉字；`四根手指` 渲染 `four.jpg`；`平/升/降/降再升` 渲染 `RouteShape`。
- 现有 `voyage.spec.ts` 保持通过。

**手工验收（对应需求 10）**

- 390×844 与 320×568 竖屏：每屏无纵向滚动，答案牌与喇叭完整可见。
- 矮屏 844×390 横屏：场景压缩，答案牌并排。
- 开启"减少动态效果"：无位移动画，反馈仍可辨。
- 断网冷启动已下载岛：可完成整关；未下载岛可回首页。
- 长按边界：2.9 秒不进入，3.0 秒进入，进入后手指抬起不误跳关。

## 9. 安全与隐私

- 纯本地 PWA，无后端、无账号、无上报；学习数据只存 `localStorage`。
- 新增 SVG/图形全部内联，不引入远程资源与第三方字体，保持离线可用。
- 家长页无敏感数据，长按仅是防误触门槛，不作为安全边界。

## 10. 迁移与清理

- 删除 `HarborView.vue` 及其样式（`.hero*`、`.island-*`、`.sheet`、`.lesson-row` 用于家长页的部分保留）。
- 删除 `main.css` 中 `.buoys`、`.mouth-demo` 之外不再使用的成人化样式。
- `docs/ui-design.md` 与 `docs/development.md` 中"回海图/再去一站/打开看看/先出航"等文案同步改为图形出口。

## 11. 风险与取舍

| 风险 | 处理 |
| --- | --- |
| 零汉字后孩子不知道该点哪 | 大图形按钮 + 首次进入自动语音 + 可点元素脉冲 |
| 长按 3 秒可发现性差（家长） | 家长页首次进入时给一次提示；文档写明入口 |
| 海龟 SVG 为占位，观感粗糙 | 单色块 + 圆角，保证表情可辨；正式美术直接替换组件内部 |
| 岛 5 图片覆盖不全 | 先保证 35 个值都有图形分支，缺图走问号占位并记 `console.warn` |
| iOS 首次音频被拦截 | 出发键本身是用户手势，音频在 `/play` 中播放在手势之后 |
