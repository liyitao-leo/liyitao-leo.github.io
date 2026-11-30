---
# ============================================================
# 【中文「爱好」页】对应顶部导航「爱好」，网址：/hobbies/
# 结构：音乐（唱片目录 + 网易云）/ 我的足迹（可缩放 3D 线稿地球）
# 数据维护：
#   - 常听专辑：_data/music.yml（网易云链接在 _config.yml 的 netease_music）
#   - 足迹地点：_data/travels.yml
#   - 摄影相册组件（_includes/album-index.html）保留在项目中，以后想恢复时随时引回即可
# ============================================================
title: 爱好
permalink: /hobbies/
---

## 音乐

爱听 R&B，下面是最近常听的几张专辑，不定时更新。

{% include music-list.html %}

---

## 我的足迹

<p class="hobby-caption"><span class="hint-pointer">点击标记查看。</span><span class="hint-touch">点按标记查看。</span></p>

{% include travel-globe.html %}
