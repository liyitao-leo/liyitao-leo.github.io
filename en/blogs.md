---
# ============================================================
# 【英文「Blogs」列表页】对应中文版：zh/blogs.md，网址：/en/blogs/
# 说明：自动读取 _posts/ 目录下的文章列表
# ============================================================
title: Blogs
lang: en
permalink: /en/blogs/
---

Notes on engineering projects, paper readings, and travel reflections will be posted here.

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
