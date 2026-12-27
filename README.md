# 星云文档

基于 [VuePress 1.x](https://vuepress.vuejs.org/zh/) 与 [vuepress-theme-reco](https://vuepress-theme-reco.recoluan.com/) 搭建的个人文档站，记录项目经验与学习笔记。

站点地址：<https://xingyun-dev.github.io/>

## 分支说明

| 分支 | 用途 |
| --- | --- |
| `main_xing` | 站点源码分支，日常修改都提交到这里 |
| `master` | GitHub Pages 发布分支，由 GitHub Actions 自动构建并强制覆盖，请勿手动修改 |

推送到 `main_xing` 后，[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 会自动构建并发布到 `master`。构建产物不再入库。

## 本地开发

建议使用 Node.js 16（高版本 Node 需设置 `NODE_OPTIONS=--openssl-legacy-provider`）。

```bash
npm install
npm run dev     # 本地预览
npm run build   # 构建到 dist/
```

## 目录结构

- `index.md`：站点首页（根目录 `README.md` 仅作仓库说明，不参与站点构建）
- `docs/`：文档内容
- `.vuepress/`：站点配置、主题与静态资源

## 版权

- 代码与配置：[MIT License](LICENSE)
- 文章内容：[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)
