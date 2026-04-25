<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app
 
This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/56def8e3-dcbe-4052-a145-80e20b8575b6

## Run Locally

**Prerequisites:**  Node.js
 

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## 最近更新记录

1. **依赖与运行配置**：
   - 已通过 `npm install` 自动处理完成相关依赖。
   - 为了主动兼容你当前系统的 **Node.js 18** 版本环境，我已安全地将原先不兼容的 `tailwindcss v4` (要求 Node 20+) 和 Vite 原生插件降级重构至 v3 稳定生态 (`tailwindcss@3.4`, `postcss`, `autoprefixer`)。
   - **✅ 现已完美解决版本报错，完全可以执行 `npm run dev` 和 `npm run build`**。
   - 并在 `vite.config.ts` 加入了 `base: './'`，避免部署后页面读取 404 的问题。
2. **GitHub Action 自动部署**：
   - 增加了 `.github/workflows/deploy.yml` 脚本。代码提交至 `main` 即可触发 GitHub Pages 自动部署。
3. **更新 `.gitignore`**：
   - 已全面改进了 `.gitignore`，阻止上传 `.vscode/`、`.idea/`、各种日志记录 (`*.log`)、开发缓存目录 (`coverage/`, `dist/`) 与敏感授权信息 (`.env`)。
