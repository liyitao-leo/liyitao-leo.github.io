---
# ============================================================
# 【中文「博客」列表页】对应顶部导航「博客」，网址：/blogs/
# 说明：本页面会自动汇总 _posts/ 文件夹里的文章，平时写新文章只需在 _posts/ 新建文件
# ============================================================
title: 博客
permalink: /blogs/
---

这里会陆续记录我的技术复盘、论文阅读笔记以及旅行见闻。

{% assign years = site.posts | group_by_exp: "post", "post.date | date: '%Y'" %}
{% for year in years %}
  <section>
    <h2>{{ year.name }}</h2>
    <ul>
      {% for post in year.items %}
        <li>
          <a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a>
          <time class="list-date" datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%m-%d" }}</time>
        </li>
      {% endfor %}
    </ul>
  </section>
{% endfor %}
