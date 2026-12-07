# 拼音岛 · PinyinIsland

面向 5 岁孩子的移动端拼音 PWA。孩子陪海龟乘船回家，经过 5 座岛、48 关。每关先听示范，再做三道二选一题。练习不限时，可以重听或跟着提示完成。

在首页点“出发”开始或续玩。长按海龟 3 秒进入家长中心，可查看学习记录、重玩旧关、下载离线岛屿，或切换到三关试玩路线（1-1 → 2-1 → 3-1）。

## 本地运行

使用 Node.js 22.18+（22.x）或 24.12+ 和 pnpm。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

运行 `pnpm test:unit --run` 检查题库、音轨和航行状态。用 `pnpm build` 检查类型并生成生产包，接着用 `pnpm preview` 验证安装和离线播放。部署目录为 `dist/`，站点使用 HTTPS 根路径。

## 项目文档

| 要做什么 | 从哪里开始 |
| --- | --- |
| 了解学习顺序、下一版改题与试玩重点 | [关卡设计](docs/levels.md) |
| 查当前 144 道题的选项、台词和提示音序 | [逐关上屏与录音稿](docs/screen-content.md) |
| 调整页面、交互或插画 | [界面与美术规范](specs/ui-visual/design.md) |
| 维护学习记录、离线包或验收版本 | [开发与验收](docs/development.md) |
