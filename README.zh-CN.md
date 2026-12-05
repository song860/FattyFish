# FattyFish

[English](README.md) | 简体中文

基于 DeepSeek API 的轻量聊天客户端，使用 Capacitor 打包为安卓应用。浏览器直接请求 API 服务，无需应用后端。

## 功能

- 六套系统提示词模板（通用、专业学术、亲切热情、简洁高效、写作、角色扮演），可填写自定义指令替代所选模板，基础身份提示始终保留。
- 深度思考开关，思考强度可调（低 / 高 / 极高）；每条回复沿用生成时的思考设置。
- 多会话、自动标题、编辑提问、重新生成与消息分支。
- 流式回答、附件上传、语音输入与朗读。
- Markdown、代码高亮、KaTeX 公式与 Mermaid 图表。
- 简体中文与英文、浅色与深色主题、历史导入导出。

## 构建

需要 Node.js 22.12+ 和 pnpm。

```sh
pnpm install
pnpm dev
```

打开 http://localhost:8090 。

生成 Web 产物：

```sh
pnpm build
```

产物位于 `dist/`。安卓应用由 Capacitor 基于 `dist/` 打包，APK 由 GitHub Actions 构建。

## 安装（安卓）

需要 Android 7.0 或更高版本。从最新 Release 下载 `app-release.apk`，在手机上打开安装。系统会要求允许安装未知来源应用；该权限只授予打开 APK 的应用（浏览器或文件管理器）。

首次启动后打开设置，填入 DeepSeek API Key。

## 命令

| 命令           | 用途                |
| -------------- | ------------------- |
| `pnpm dev`     | 启动开发服务器      |
| `pnpm build`   | 构建到 `dist/`      |
| `pnpm type`    | TypeScript 类型检查 |
| `pnpm lint`    | oxlint 检查         |
| `pnpm test`    | 运行测试            |
| `pnpm format`  | oxfmt 格式化        |

## 数据与存储

API Key 与设置保存在应用本地存储中，会话与附件保存在 IndexedDB。API Key 在应用私有存储中明文保存，请勿在共享设备上使用。

发送消息、上传附件和使用语音功能时，相应内容会提交给配置的 API 服务。历史导入导出使用 ZIP 格式，不包含 API Key、设置和非图片附件原件。

## 许可证

[MIT](LICENSE)。FattyFish 基于 DeepSeek chat-demo 构建，保留原版权声明；第三方依赖遵循各自的许可证。
