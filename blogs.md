---
title: 笔记
permalink: /blogs/
---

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
