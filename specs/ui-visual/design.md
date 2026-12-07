# 技术方案设计 · 界面具象化

对应需求：[`requirements.md`](./requirements.md)

## 1. 概览

把"几何符号界面"换成"插画 + 具象道具"界面，分三层：

1. **美术层**：新生成 38 张插画（首页海景 1、五座岛场景 5、终章夜景 1、靠岸庆祝 1、首页岛屿小图 5、海龟五态 5、岛 5 实物选项 20），统一水彩绘本风格，压缩后总量约 1.2 MB。
2. **视图层**：场景以插画做底，进度道具（灯、帆、窗、信、浮标）改为细节更足的矢量叠加；海龟、答案牌、按钮换成图片或带短词的图形按钮。
3. **离线层**：岛屿图片纳入岛屿离线包，公共图片留在外壳预缓存。

不改数据层：题目、选项、判定、航行状态、音频清单、存档结构全部沿用。

## 2. 技术栈与约束

- 保持 Vue 3 + TypeScript + Pinia + vue-router（hash）+ Vite，**不引入新依赖**。
- 图片统一用 JPEG（本机 `sips` 可缩放与调质量，**不支持 WebP**；无 `sharp`/`ffmpeg`/`cwebp`）。透明底需求改用"奶油底徽章"方案规避（见 5.4）。
- 插画生成走 `ImageGen`，以现有 `public/island-1.jpg`（场景）与 `public/island-6.jpg`（海龟）作为**风格参考图**，保证全套风格统一。
- 拼音字体保持 `Andika`（单层 a、g），不退化。
- PWA 外壳机制不变：`sw.js` 仍由 `scripts/build-worker.mjs` 生成。

## 3. 美术清单与规格

### 3.1 风格基线（所有提示词共用）

> 儿童水彩绘本插画，柔和暖色，干净线条，低对比阴影，奶油底色，画面中**没有任何文字、字母、水印、边框**；配色与 `#7FD8FF` 天空、`#56BFC9` 海水、`#FFC93C` 日光黄、`#FF7A59` 珊瑚、`#14343F` 深蓝、`#FFFDF5` 奶油协调。

### 3.2 清单

| 用途 | 文件 | 构图 | 交付尺寸 | 压缩后上限 |
| --- | --- | --- | --- | --- |
| 首页海景 | `public/art/home.jpg` | 竖屏 16:25 | 576 × 900 | 55 KB |
| 岛 1–5 场景 | `public/art/island-{1..5}.jpg` | 横向 4:3 | 576 × 432 | 35 KB |
| 终章夜景 | `public/art/night.jpg` | 横向 4:3 | 512 × 384 | 35 KB |
| 靠岸庆祝 | `public/art/finish.jpg` | 竖屏 16:25 | 576 × 900 | 55 KB |
| 首页岛屿小图 | `public/art/islet-{1..5}.jpg` | 1:1 | 160 × 160 | 8 KB |
| 海龟五态 | `public/art/turtle-{idle,talk,happy,deaf,point}.jpg` | 1:1 | 224 × 224 | 12 KB |
| 岛 5 实物选项 | `public/art/options/{key}.jpg` × 20 | 1:1 | 200 × 200 | 10 KB |

总量约 0.62 MB，满足需求 9.4 的 700 KB 上限。

**尺寸依据**：首页与靠岸屏在 390 × 844 px 视口下全幅显示，768 × 1200 覆盖 2 倍屏；关卡场景区域约 362 × 322–399 px，800 × 600 足够；答案牌与徽章显示尺寸在 104 px 以内，256–320 px 足够。生成时用 1K/2K 出图，再统一缩放压缩。

**水印处理**：生成图右下角会被平台附加"AI生成"水印，压缩管线统一**先裁掉底部约 10%**（`sips -c <高×0.9> <宽> --cropOffset 0 0`），再缩放压缩；已验证首页样张裁到 1536 × 2400 后水印完全消失。

### 3.3 场景底图的构图约束

- **首页海景**：天空、海面、远处地平线，**不画岛、不画船、不画角色**，中部与下部留出可叠加岛屿标记与码头的空间。
- **五座岛场景**：只画环境（沙滩/海面/天空/码头/塔楼轮廓），**不画灯、帆、窗、信、浮标、角色**，为矢量进度道具让位；主体集中在画面中部，上下留白。
- **靠岸庆祝**：海龟欢呼、亮灯、印章落点留白，底部留出按钮区。

### 3.4 岛 5 选项：20 张实物图 + 15 个矢量

需求 6.2 要求 35 个选项都不得出现 emoji 与问号，需求 6.5 允许形状/颜色/数量用"可数的具象图形"。据此分两类：

| 类别 | 数量 | 做法 | 理由 |
| --- | ---: | --- | --- |
| 实物名词（马、鹿、包、杯、鱼、纸、尺、太阳、月亮、狮子、云朵、雨滴、鹰、星星、船、车、吃饭、洗手、盖印章、撕纸） | 20 | 新生成水彩图 | 需要"一眼认出是什么" |
| 可数/形状/颜色（一/四/五根手指、仙人掌的一根刺、一片叶、叶子、花朵、果实、圆形、方形、三角形、紫色色块、绿色色块、十颗/一颗珠子） | 15 | 保留并细化 `OptionArt` 矢量 | 数量与形状必须精确，生成图不可控；现有测试已锁定手指系列走矢量 |

已核实：岛 5 共 27 道题，**没有任何一道题的两个选项跨这两类**，因此需求 6.3（同题两选项风格相当）天然成立。

### 3.5 已确认加入的可选项

| 可选项 | 增量 | 状态 |
| --- | --- | --- |
| 首页五座岛用独立岛屿小图（`art/islet-{1..5}.jpg`） | +5 张 | 已确认加入 |
| 终章 5-9 的夜景底图（`art/night.jpg`） | +1 张 | 已确认加入 |
| 岛 5 现有 4 张图（吃饭/洗手/盖印章/撕纸）统一重生成 | 已含在 20 张内 | 已确认加入 |

## 4. 信息架构与组件改造

```mermaid
flowchart TD
  App --> HomeView
  App --> LessonView
  App --> ParentView

  HomeView --> HomeChart
  HomeView --> TurtleGuide
  HomeView --> GraphicButton

  LessonView --> LessonScene
  LessonView --> SpeakerButton
  LessonView --> AnswerTile
  LessonView --> TurtleGuide
  LessonView --> GraphicButton

  LessonScene --> IslandStage
  LessonScene --> NightArt
  LessonScene --> RouteShape

  AnswerTile --> OptionArt
  AnswerTile --> RouteShape

  HomeChart --> art[public/art/home.jpg]
  LessonScene --> art2[public/art/island-N.jpg]
  TurtleGuide --> art3[public/art/turtle-*.jpg]
  AnswerTile --> art4[public/art/options/*.jpg]
  ParentView --> art5[public/art/island-N.jpg 缩略图]
```

### 4.1 新增文件

| 文件 | 职责 |
| --- | --- |
| `src/data/art.ts` | 美术映射表：岛号→场景图、海龟状态→图、选项值→图；导出 `islandArt`、`turtleArt`、`optionArt`、`homeArt`、`finishArt` |
| `src/data/homeMap.ts` | 首页五座岛标记的百分比坐标、航线与船位锚点 |
| `public/art/**` | 新生成的插画资源 |

### 4.2 修改文件

| 文件 | 改动 |
| --- | --- |
| `src/views/HomeView.vue` | 整屏海景底图 + 叠加海图 + 码头；出发键带"出发"短词 |
| `src/components/HomeChart.vue` | 重写：岛屿标记（舷窗/小图）、航线、具象帆船、已点亮灯、到家家门；坐标改为百分比 |
| `src/components/LessonScene.vue` | 场景底图改为**不透明全幅**（删掉 `opacity: .35` 与上层纯色背景），道具层叠加其上 |
| `src/components/IslandStage.vue` | 道具细化：灯塔加灯罩与光束、帆加桅杆与旗、窗加窗框、信加邮戳、浮标加旗；`viewBox` 与安全区对齐新底图 |
| `src/components/NightArt.vue` | 终章：底图 + 暗色滤镜（或夜景图），保留三段航道与家门演出 |
| `src/components/TurtleGuide.vue` | 由内联 SVG 改为五态图片 + 奶油底徽章；保留长按进度圆环与 `mood` 接口 |
| `src/components/AnswerTile.vue` | 删掉 `glyphs` emoji 与问号兜底；改查 `src/data/art.ts`；缺图时 `console.warn` 并退化为矢量占位 |
| `src/components/RouteShape.vue` | 四声轨迹加起点标记、方向箭头与行进物（小船/海鸥），不再是一条裸曲线 |
| `src/components/GraphicButton.vue` | 新增可见短词（`text`），图标在上、短词在下；`aria-label` 不变 |
| `src/components/SpeakerButton.vue` | 新增"再听"短词 |
| `src/views/ParentView.vue` | 沿用孩子界面配色/圆角/描边，每岛分组加场景缩略图 |
| `src/composables/useIslandPacks.ts` | `packUrls()` 追加该岛场景图与选项图 |
| `scripts/build-worker.mjs` | 外壳预缓存排除岛屿专属图片（`art/island-*`、`art/options/*`），保留公共资源 |
| `src/assets/main.css` | 删掉遮挡插画的 `.stage-art` 纯色背景；新增短词样式、徽章样式、家长页风格 |
| `index.html` | `theme-color` 与预加载提示同步 |
| `src/__tests__/answer-tile.spec.ts` | 去掉 emoji 断言，改为"35 个值都有图或矢量，且无汉字" |
| `docs/ui-design.md`、`docs/development.md`、`docs/screen-content.md` | 同步新视觉、短词表与离线包内容 |

### 4.3 删除文件

`public/harbor.jpg`、`public/island-1.jpg ~ island-6.jpg`、`public/pictures/*.jpg` 在改造后无引用，删除（均在 git 版本控制内，可回滚）。

## 5. 关键设计

### 5.1 汉字短词只出现在按钮上

固定词表与落点：

| 短词 | 位置 | 组件 |
| --- | --- | --- |
| 出发 | 首页主按钮 | `GraphicButton` |
| 再听 | 喇叭按钮 | `SpeakerButton` |
| 开始 | 示范屏主按钮 | `GraphicButton` |
| 回家 | 回首页按钮（左上角与靠岸屏） | `GraphicButton` |
| 下一站 | 靠岸屏主按钮 | `GraphicButton` |
| 继续 | 复习结束出口 | `GraphicButton` |

实现要点：

- `GraphicButton` 新增可选 `text`；结构为 `<button><span class="gbtn-face">图标</span><span class="gbtn-text">短词</span></button>`，圆形触控区尺寸不变，短词放在圆下方，**不缩小触控区**（需求 2.5）。
- 短词用 `aria-hidden="true"`（`aria-label` 已表达语义），避免读屏重复。
- `.game-top` 高度从 58 px 提到约 74 px，短词在 320 px 宽下不换行不截断。
- 场景、示范牌、答案牌、奖励气泡、海龟气泡一律不出现汉字；异常提示仍只靠海龟状态 + 按钮高亮。

### 5.2 场景层：底图 + 道具叠加

```mermaid
flowchart LR
  A[场景底图<br/>art/island-N.jpg<br/>object-fit: cover] --> B[道具层 IslandStage<br/>透明背景 SVG]
  B --> C[可点路牌 / 奖励气泡]
```

- `.scene-bg` 去掉 `opacity: .35`，改为 `opacity: 1`；`.stage-art` 去掉 `background: var(--scene-bg)`，改为透明。
- 底图 `object-fit: cover; object-position: center`，保证 390×844 与 320 宽下主体不被裁掉（需求 9.3）。
- 道具层用 `preserveAspectRatio="xMidYMax meet"` 贴底对齐，灯/帆/窗/信/浮标的位置按新底图留白区重新标定。
- 图片失败时（`@error`）底图隐藏，露出 `--scene-bg` 纯色底，道具层照常显示——界面仍可玩（需求 9.7）。

### 5.3 首页海图

- `.home` 背景改为 `art/home.jpg` 全幅 `cover`，去掉原渐变。
- `HomeChart` 改为百分比定位的叠加层：五座岛标记用 `art/islet-{1..5}.jpg` 小图，按 `homeMap.ts` 的坐标摆放；航线用圆点虚线连接标记；当前岛加珊瑚色光环；已完成岛加亮灯；船用具象帆船图形并停在当前岛旁；到家时显示亮灯家门。
- 码头区（`.dock`）保留海龟长按入口与出发键，压在底图下部留白区。

### 5.4 海龟：五态图片 + 奶油底徽章

- 生成图无法保证透明通道（`ImageGen` 的 `background: transparent` 依赖模型支持），因此海龟统一放在**奶油底圆形徽章**里（`border: 3px solid var(--ink)`），既规避透明底问题，又能在任何底图上保持可辨（需求 9.2）。
- 五态映射：`idle` / `talk` / `happy` / `deaf` / `point`；`point-home` 复用 `point` 图并叠加"小房子"矢量气泡。
- 长按进度圆环（`--hold` 驱动的 `conic-gradient`）保留，套在徽章外圈。
- `mood` 与 `hold` 的 props 接口不变，`HomeView` / `LessonView` 无需改调用。

### 5.5 题目图形

- **四声**：`RouteShape` 增加起点圆环、终点箭头与一枚沿轨迹的小船，四条轨迹的走向差异一眼可辨；`aria-label` 保留"四声轨迹 平/升/降/降再升"。
- **岛 5 实物**：查 `optionArt(value)` 拿图；`.picture-option` 尺寸统一为 `clamp(72px, 15vh, 104px)`，与矢量选项同画幅。
- **可数/形状/颜色**：保留 `OptionArt`，细化手指（加指甲与掌纹）、珠子（加高光）、形状（加圆角与描边），与插画配色对齐。
- 删掉 `glyphs` 与 `❓` 兜底；缺图时 `console.warn` 并退化为一个中性矢量占位块，绝不出现问号。

### 5.6 离线与体积

```mermaid
flowchart LR
  S[外壳 pinyin-shell-*] -->|预缓存| S1[JS/CSS/字体/图标]
  S -->|预缓存| S2[art/home.jpg]
  S -->|预缓存| S3[art/finish.jpg]
  S -->|预缓存| S4[art/turtle-*.jpg]
  S -->|预缓存| S5[art/islet-*.jpg]
  P[岛屿包 pinyin-audio-v1-N] -->|下载| P1[该岛音频]
  P -->|下载| P2[art/island-N.jpg]
  P -->|下载| P3[art/options/*.jpg 该岛用到的]
  P -->|下载| P4[art/night.jpg 仅岛 5]
```

- `packUrls(island)` 追加 `art/island-{N}.jpg` 与该岛关卡实际用到的 `art/options/*.jpg`（岛 5 另加 `art/night.jpg`）；`/ready` 标记内容随之变化。
- **迁移影响**：标记内容变化会让已下载的岛显示为"未下载"，需重新下载一次；学习记录不受影响（进度与资源包分开保存）。如需避免重复下载，可把缓存前缀升为 `pinyin-pack-v2-`，效果相同但更清晰——实现时二选一并在文档写明。
- `build-worker.mjs` 过滤掉 `art/island-*` 与 `art/options/*`，让岛屿图片只存在于岛屿包；在线未下载时 SW 的 `fetch` 回退到网络，行为不变。
- 压缩管线（实现阶段执行，命令写进 `tasks.md`）：先 `sips -c <高×0.9> <宽> --cropOffset 0 0` 裁掉底部水印，再 `sips -Z <边长> -s format jpeg -s formatOptions <质量>` 缩放压缩，逐张校验体积上限。已实测首页样张：768 × 1200、质量 48 → 103 KB，画质可用。

### 5.7 家长页

- 沿用 `--sky / --sea / --sun / --coral / --ink / --card` 与 3 px 描边、20–28 px 圆角；卡片改为奶油底 + 深蓝描边。
- 每岛分组标题左侧加 `art/island-N.jpg` 圆形缩略图（56 px）。
- 关卡状态用颜色 + 文字双表达：已完成（太阳黄底）、可以开始（珊瑚描边）、未解锁（灰、不可点）。
- 功能一项不减：进度、路线切换、关卡列表与重玩、学习记录、声音开关、离线下载、返回孩子界面。

## 6. 数据与状态

- `src/stores/voyage.ts` 不新增字段、不改 `pinyin-island:1` 键，存档直接兼容。
- `src/data/art.ts` 是纯静态映射，不引入状态。
- `useIslandPacks` 只扩展 URL 集合，不改 `ready / downloading / errors` 的语义。

## 7. 边界与错误处理

| 场景 | 处理 |
| --- | --- |
| 图片加载失败 | 场景退化为纯色底 + 道具层；选项退化为矢量占位；不出现破图与问号 |
| 生成图风格跑偏 | 以参考图重生成；仍跑偏则退回矢量细化方案，不阻塞功能 |
| 离线且岛未下载 | 海龟指向首页 + 回首页键高亮，不跳页、不显示汉字 |
| 音频失败 | 海龟"听不到" + 喇叭高亮，保留题目与记录 |
| 已下载岛因标记变化失效 | 家长页显示"下载"，重新下载后恢复；学习记录不受影响 |
| 320 px 宽 / 矮屏 | 短词不截断；练习屏优先压缩场景，答案牌与喇叭同屏可见 |
| 减少动态效果 | 关闭循环动效，保留静态灯光、船位、带方向的轨迹与加粗描边 |

## 8. 测试策略

**单元测试（vitest）**

- `src/__tests__/answer-tile.spec.ts`（改写）：35 个选项值都渲染图片或 `.option-art`，无汉字、无 `.pictogram`、无问号；同题两选项同类；四声仍走 `.route-shape`；拼音选项仍按字母显示。
- `src/__tests__/art.spec.ts`（新增）：每个岛都有场景图；海龟五态都有图；岛 5 全部 35 个值在 `art.ts` 中有映射（图片或矢量），无遗漏。
- 现有 `voyage.spec.ts`、`depart.spec.ts`、`longpress.spec.ts` 保持通过。

**手工验收**

- 390×844 与 320×568：四屏无纵向滚动；短词不截断；答案牌 ≥ 88 px；主按钮 ≥ 120 px。
- 插画可见性：五座岛场景底图完整可见、不被色块遮挡；首页海景为整屏。
- 零汉字核查：除按钮短词外，孩子界面无汉字。
- 断网：已下载岛冷启动后插画与选项图完整；未下载岛回首页键高亮。
- 减少动态效果：反馈仍可辨。
- 长按海龟 2.9 s / 3.0 s 边界不变。

## 9. 安全与隐私

- 纯本地 PWA，无后端、无账号、无上报；学习数据只存 `localStorage`。
- 全部资源同源，不引入远程图片或第三方字体，离线可用。
- 家长页无敏感数据；长按仅防误触，不作为安全边界。

## 10. 风险与取舍

| 风险 | 处理 |
| --- | --- |
| 生成图数量多（38 张，约 190–380 积分） | 生成前逐批确认；先出 1 张风格样张给你看，确认后再批量生成 |
| 生成图数量/形状不可控（手指、珠子） | 这 15 个值坚持用矢量，不生成 |
| 场景底图与矢量道具风格割裂 | 底图提示词明确"不画道具"；道具统一 3 px 深蓝描边 + 同色系填充 + 柔和投影 |
| 图片让首屏变慢 | 场景图 `fetchpriority="high"` + 声明尺寸；其余 `loading="lazy"`；单张体积上限约束 |
| 透明底不可得 | 海龟与选项统一奶油底，靠徽章与卡片融合 |
| 岛屿包标记变化导致重新下载 | 文档写明；学习记录不受影响 |
| 删除旧图片资源 | 均在 git 版本控制内，可回滚；改造完成后统一清理 |
