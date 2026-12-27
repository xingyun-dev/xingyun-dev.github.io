#!/usr/bin/env sh
# [已弃用] 部署已由 .github/workflows/deploy.yml (GitHub Actions) 取代，请勿再手动强推 master。

# 确保脚本抛出遇到的错误
set -e

# 生成静态文件
npm run build

cd ./dist

git init

git add -A

git commit -m '--deploy'


# 如果发布到 https://<USERNAME>.github.io/<REPO>
# git push -f git@gitee.com:wht050106/vuepress-blog.git master:gh-pages
git push -f  git@github.com:xingyun-dev/xingyun-dev.github.io.git master

cd -

