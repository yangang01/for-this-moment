# 给此刻的你

一份面向手机竖屏的私人互动短片。作品以消息回应、陪伴、吃醋与说出口为叙事线，经过六章互动，最终汇聚成“回应星核”。

## 在线访问

发布后地址：<https://yangang01.github.io/for-this-moment/>

首次触碰页面后浏览器才允许声音播放。建议竖屏、开启声音体验。

## 本地运行

需要 Node.js 18+ 和 pnpm。

```bash
pnpm install
pnpm dev
```

验证与生产构建：

```bash
pnpm test
pnpm build
```

静态文件输出到 `dist/`。

## 声音设计

- 前半段使用 Web Audio 实时生成的原创环境声与交互反馈音。
- 进入“偏航”后，本地歌曲逐渐淡入，并在“说出口”和“回应星核”阶段增强。
- 隐藏留言出现时歌曲自动降低音量，避免盖住文案。
- 声音按钮同时控制歌曲和程序声音；页面切到后台时会暂停。

歌曲文件位于 `public/audio/special-person.mp3`。该文件仅应在权利人允许的范围内使用；公开部署前，仓库所有者应确认拥有相应的公开传播或网络使用授权。

## 项目结构

- `src/acts/`：六章互动场景。
- `src/components/`：体验外壳、粒子画布与通用控件。
- `src/experience/`：状态机、时间线与性能策略。
- `src/particles/`：Three.js 粒子宇宙与回应星核。
- `src/audio/`：程序生成配乐与歌曲播放控制器。
- `src/content/`：集中管理的私人文案。
- `tests/`：状态、内容、音频与粒子行为测试。
- `docs/`：产品规格、实施计划与验收记录。

## GitHub Pages

推送到 `main` 后，`.github/workflows/deploy-pages.yml` 会自动执行测试、构建并发布 `dist/`。仓库 Pages 的 Source 需要选择 **GitHub Actions**。
