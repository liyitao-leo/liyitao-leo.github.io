---
# ============================================================
# 【中文「经历」页】对应顶部导航「经历」，网址：/experience/
# 修改范围：教育背景、国际交流、代表项目（项目名 / 关键词 / 概述 / 成果 / 照片）
# ============================================================
title: 经历
permalink: /experience/
---

## 教育背景

- **西南交通大学**（2027 级入学 · 推免）  
  信息科学与技术学院 · 通信工程 · 硕士研究生，师从[**刘刚**](https://faculty.swjtu.edu.cn/liugang/)副教授。
- **辽宁工程技术大学**（2023 – 2027 · 本科在读）  
  电子与信息工程学院 · 电子信息工程；**博智超云实验室**成员；英语水平：**CET-6（573）**。

---

## 国际交流

- **2026.07.03 – 2026.07.19** · **俄罗斯乌拉尔联邦大学（Ural Federal University, UrFU）**  
  获学校公派参加 **2026 Summer University** 国际暑期大学项目，与跨学科团队完成全英文工程方案设计，在 **HackAtom** 国际黑客松竞赛中荣获 **Best Project**。

---

## 代表项目 {#projects}

<article class="project-showcase">
  <!-- 1. 项目名 -->
  <header class="project-head">
    <h3 class="project-name">涵安智行（Cloud Flow）</h3>
    <p class="project-sub">基于 AIoT 边缘视觉的多模态涵洞内涝监测与动态通行预警系统</p>
  </header>

  <!-- 2. 关键词（横排展示） -->
  <div class="project-row project-keywords">
    <span class="project-label">关键词</span>
    <div class="keyword-pills">
      <span>AIoT 端边云</span>
      <span>边缘视觉</span>
      <span>多模态感知</span>
      <span>内涝预警</span>
    </div>
  </div>

  <!-- 3. 项目概述（一段式、首行缩进、两端对齐） -->
  <div class="project-block">
    <h4 class="project-sec-title">项目概述</h4>
    <p class="project-overview">面向城市涵洞及低洼易涝路段，系统采用端边云协同架构。通过“YOLOv11 视觉水尺解算与超声波测距、水位传感器”多模融合监测实时积水深度，结合星闪 V2X 车路通信与 YOLOv11 视觉车型识别，获取不同车辆的底盘及进气口等涉水安全高度。边缘节点本地比对水深与安全阈值，联动道闸与声光屏提示，实现分车型动态放行与拦截，且支持断网独立运行。监测与预警数据同步上传至华为云 IoT 平台，对接网页管理端与微信小程序，提供全域水位监控及避涝导航服务。</p>
  </div>

  <!-- 4. 项目成果 -->
  <div class="project-block">
    <h4 class="project-sec-title">项目成果</h4>
    <ul class="outcome-list">
      <li>省级大学生创新创业训练计划项目（优秀结题）</li>
      <li>第 19 届中国大学生计算机设计大赛（物联网应用赛道）国家级二等奖</li>
    </ul>
  </div>

  <!-- 5. 项目照片：图片统一放进 assets/images/projects/ 文件夹 -->
  <!-- 排版切换方法（只需改下面 class 和 --photo-width）：
       1) 单张居中调大小：<div class="project-photos is-single" style="--photo-width: 75%;">（改 75% 可调宽窄）
       2) 两张并排：      <div class="project-photos cols-2">
       3) 三张并排：      <div class="project-photos cols-3">
       放好照片后，删掉下方 <p class="project-media-placeholder"> 一行，取消注释对应模板即可。 -->
  <div class="project-block">
    <h4 class="project-sec-title">项目照片</h4>
    <div class="project-photos is-single" style="--photo-width:  45%;">
      <figure>
        <img src="{{ '/assets/images/projects/“涵安智行”实物系统.jpg' | relative_url }}" alt="“涵安智行”实物系统" loading="lazy" decoding="async">
        <figcaption>“涵安智行”实物系统</figcaption>
      </figure>
    </div>
    <!--
    【后续增图模板】两张并排改成 cols-2，三张并排改成 cols-3；单图调大小改上面 --photo-width 的数值（如 360px 或 65%）
    <div class="project-photos cols-2">
      <figure>
        <img src="{{ '/assets/images/projects/cloudflow-1.jpg' | relative_url }}" alt="系统架构图">
        <figcaption>系统架构图</figcaption>
      </figure>
      <figure>
        <img src="{{ '/assets/images/projects/cloudflow-2.jpg' | relative_url }}" alt="边缘节点硬件实物">
        <figcaption>边缘节点硬件实物</figcaption>
      </figure>
    </div>
    -->
  </div>
</article>
