# FattyFish

English | [简体中文](README.zh-CN.md)

A lightweight chat client built on the DeepSeek API, packaged for Android with Capacitor. The browser talks to the API service directly; there is no application backend.

## Features

- Six selectable system-prompt templates (general, academic, warm, concise, writing, role play), plus free-form custom instructions that replace the selected template. The base identity prompt is always kept.
- A deep-thinking toggle with adjustable effort (low / high / maximum); each reply keeps the thinking settings it was generated with.
- Multiple conversations with automatic titles, message editing, regeneration and branching.
- Streaming replies, attachments, voice input and read-aloud.
- Markdown, syntax highlighting, KaTeX math and Mermaid diagrams.
- Simplified Chinese and English, light and dark themes, chat history import and export.

## Build

Requires Node.js 22.12+ and pnpm.

```sh
pnpm install
pnpm dev
```

Open http://localhost:8090.

To build the web assets:

```sh
pnpm build
```

The output is written to `dist/`. The Android app is packaged from `dist/` with Capacitor, and APK builds are produced by GitHub Actions.

## Install (Android)

Android 7.0 or newer is required. Download `app-release.apk` from the latest release and open it on the device. Android asks for permission to install apps from unknown sources; the permission applies to the app (browser or file manager) that opens the APK.

On first launch, open Settings and enter your DeepSeek API key.

## Commands

| Command        | Description                  |
| -------------- | ---------------------------- |
| `pnpm dev`     | Start the development server |
| `pnpm build`   | Build into `dist/`           |
| `pnpm type`    | Run TypeScript type checks   |
| `pnpm lint`    | Lint with oxlint             |
| `pnpm test`    | Run the test suite           |
| `pnpm format`  | Format with oxfmt            |

## Data and storage

Your API key and settings are stored in the app's local storage. Conversations and attachments are stored in IndexedDB. The API key is kept unencrypted in the app's private storage; avoid using the app on shared devices.

Sending messages, uploading attachments, and using speech features sends the relevant content to the configured API service. History import and export use ZIP archives and exclude the API key, settings and non-image attachments.

## License

[MIT](LICENSE). FattyFish is based on the DeepSeek chat-demo project; the original copyright notice is retained. Third-party dependencies are subject to their own licenses.
