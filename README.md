# 李溢涛的个人网站

## 第一次只学改一句话

1. 双击本目录里的「打开我的网站.cmd」，等浏览器打开首页。预览时让启动窗口保持打开。
2. 用记事本打开同目录的 `index.md`，找到「近期动态」。
3. 在下面添一行，例如 `- 今天整理了涵安智行的项目照片。`，按 Ctrl+S 保存。回到浏览器就能看到这句话。

以后想改项目介绍，打开 `projects.md`。想改教育经历，打开 `experience.md`。想改获奖记录，打开 `awards.md`。替换照片时，用自己的 JPG 图片覆盖 `assets/images/portrait.jpg`。

## 把修改发到网上

本地保存后，你的电脑会先显示新内容。GitHub 仓库保存网站文件，GitHub Pages 把网页展示给访客。首次发布要把这个目录连接到自己的 GitHub 仓库，并选择 GitHub Actions 作为 Pages 发布来源。

设置完成后，可以用 GitHub Desktop 打开这个仓库，查看修改，在 Summary 填写「更新个人简介」，点击 Commit to main，再点击 Push origin。仓库 Actions 页显示绿色对勾后，打开 Pages 提供的网址，就能看到新版。

## 文件与来源

配置文件 `_config.yml` 管站名和联系方式。改配置后需要重启预览。博客文章在 `_posts`，复制已有文章、修改日期、文件名和内容后就会自动出现在笔记列表。样式文件是 `assets/css/main.css`。

资料和照片根据本人提供的简历整理。版式参考 [Hanlin Cai 的开源个人网站](https://github.com/GuangLun2000/GuangLun2000.github.io)，原项目的版权与许可见 LICENSE。
