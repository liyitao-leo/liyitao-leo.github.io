# 个人主页维护地图（VS Code 速查手册）

以后在 VS Code 编辑网站，直接点 **文件 → 打开文件夹**，选中 `桌面/个人网站/site-jekyll`。
运行生成的 `_site`、`.jekyll-cache` 等系统目录已通过 `.vscode/settings.json` 自动隐藏，你在左边看到的都是真正有用的文件。

---

## 一、平时改内容，只看这 4 个地方

| 你想改什么 | 打开哪个文件夹 / 文件 | 说明 |
| :--- | :--- | :--- |
| **所有中文页面内容** | `zh/` 文件夹 | `home.md`（首页）、`experience.md`（经历与项目）、`publications.md`（论文）、`awards.md`（荣誉）、`hobbies.md`（爱好）、`blogs.md`（博客列表）、`contact.md`（联系我） |
| **所有英文页面内容** | `en/` 文件夹 | 与 `zh/` 下的 **7 个文件名完全一一对应**，一一对照修改即可 |
| **姓名、校徽、多邮箱、网易云、照片尺寸、跳转设置** | `_config.yml` | 里面每行都有中文注释；**改完 `_config.yml` 后需重启本地预览生效** |
| **3D 地球旅行足迹 & 摄影相册照片** | `_data/travels.yml` 和 `_data/photos.yml` | 加城市或加照片直接按文件里的注释多抄几行即可，不用碰 HTML/JS |
| **写新博客文章** | `_posts/` 文件夹 | 复制现有文件，改名为 `年-月-日-英文名.md` 即可自动出现在博客页 |

---

## 二、其他文件夹是干嘛的？（一般不用动）

- `assets/images/`：图片按用途分三个位置存放：
  - 根目录 `assets/images/`：个人头像（`portrait2.jpg`）与校徽（`SWJTU校徽.jpg`）；
  - `assets/images/projects/`：**项目照片专用**（在 `zh/experience.md` 与 `en/experience.md` 中引用）；
  - `assets/images/photos/`：**个人摄影相册专用**（可按主题再建子文件夹）。
- `assets/css/main.css`：全站颜色、字号、卡片、相册和 3D 地球的外观样式。
- `assets/js/site.js`：链接新开标签页、一键复制邮箱、相册放大灯箱、3D 地球交互逻辑。
- `_layouts/` 与 `_includes/`：网页骨架与公共模块（导航栏、侧边栏、相册组件、3D 地球组件），每个文件顶部都有中文注释说明作用。
- `打开我的网站.cmd`：在 Windows 文件夹双击即可启动本地预览（`http://127.0.0.1:4000/`）。

---

## 三、常用操作速查

1. **加第二个邮箱**：打开 `_config.yml`，找到 `emails:`，取消下方示例的 `#` 注释填上新邮箱，重启预览即可在「邮箱 / 联系我」页看到并一键复制。
2. **加网易云音乐主页**：打开 `_config.yml`，在 `netease_music: ""` 引号里粘贴你的网易云个人主页链接。
3. **给相册加照片**：把 JPG 照片放进 `assets/images/photos/`，然后在 `_data/photos.yml` 取消注释填上文件名和说明。
4. **给 3D 地球加去过的城市**：打开 `_data/travels.yml`，照着现有城市复制一段，改成新城市的经纬度和回忆。
5. **改链接跳转方式**：在 `_config.yml` 找到 `link_target_mode:`，`"all"` 是所有页面跳转都新开标签页，改成 `"external"` 则仅站外链接新开标签页。
