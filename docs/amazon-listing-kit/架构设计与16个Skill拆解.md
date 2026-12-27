---
title: 【1】架构设计与 16 个 Skill 拆解：为什么不用纯大模型硬改表
date: 2026-12-27
sidebar: 'auto'
categories:
 - 项目
tags:
 - amazon
 - AI
 - 跨境电商
publish: true
isShowComments: true
---

::: tip
纯让大模型直接读几百行 Excel、算价格、数德语特殊字符的 UTF-8 字节、再逐格往 `.xlsm` 里回填，翻车率极高。`amazon-listing-kit` 的核心思想只有一句话：**把判断和编排交给 AI，把计算、填表和校验交给确定性的 Python 脚本。**
:::

<!--more-->

## 为什么不直接把表格扔给大模型？

在实际跑跨境铺货表时，纯大模型操作 Excel 至少会在 5 个地方翻车：

1. **字节计数错乱**：德语的 `ä / ö / ü / ß` 每个占 2 个 UTF-8 字节，日文汉字假名通常占 3 个字节。大模型按“视觉字符”或 Token 估算，动不动就超 `249` 字节或浪费几十字节空间。
2. **定价与小数解析失误**：遇到 `19,99 €`、`1.299,00 EUR` 或日元整数 `¥2,980`，一旦正则写松或千分位处理错，售价就会缩水成荒唐的零头。
3. **父子关系与颜色撞键**：批量合并大链接时，大模型极易漏改某几行的父 SKU，或者顺手删掉防重前缀 `01# `，导致上传触发 `VAR_DUP` 或 `13013`。
4. **规则漂移与记忆冲突**：把规则同时写在聊天记忆、Prompt 和文档里，时间一长就会互相打架。
5. **上下文爆炸**：把几十张商品主图直接读进主对话，不仅烧额度，还会让后续步骤的注意力迅速退化。

因此，`amazon-listing-kit` 从底层做了 **三层解耦**：

```text
┌──────────────────────────────────────────────────────────┐
│ 入口与编排层：AGENTS.md + SKILL.md + 16 个模块化 Skill   │
│ （负责跟卖家对话、确认业务拍板点、调度步骤、委派看图）     │
├──────────────────────────────────────────────────────────┤
│ 单一权威配置层：config/口径.yaml + config/sites/*.json    │
│ （数值、边界、定价、品牌、9 站规则、映射表全部集中在此）    │
├──────────────────────────────────────────────────────────┤
│ 确定性执行与门禁层：scripts/*.py + gate.py + doctor      │
│ （适配、合并、求解、250 词打包、填模板、5 项交付门禁）     │
└──────────────────────────────────────────────────────────┘
```

## 入口设计与跨平台兼容性

为了做到“解压扔进任何 AI 工具就能开工”，仓库根目录同时维护了两种标准入口：

- **`AGENTS.md`**：面向 Antigravity、Codex、Cursor、Claude Code、豆包工作等支持工作区规则文件的通用入口，集中写明了必读顺序、十条铁律、14 节点速查与提速策略。
- **`SKILL.md` + `install.py`**：面向想长期安装为原生技能的用户，一条安装命令支持 `antigravity`、`workbuddy`、`project`、`claude`、`codex`、`cursor`、`agents` 等多种目标目录，且**覆盖升级与卸载时默认保留用户自己的 `config/口径.yaml`**。

另外，`config/口径.yaml` 采用的是**纯 JSON 兼容写法**（UTF-8），直接用 Python 标准库 `json` 读取——用户电脑甚至不需要额外装 `PyYAML`。

## 9 大站点配置驱动（`config/sites/*.json`）

所有站点差异被抽离到 `config/sites/<SITE>.json`（由纯标准库 `scripts/lib/site_profile.py` 加载），全链脚本通过 `--site <SITE>` 与 `口径.yaml` 配合自动切换：

- **币种与小数位**：如 `JP` 为零小数站点，默认尾数自动设为 `0`；`DE / FR / IT / ES` 支持欧式逗号小数与千分位。
- **价格正则与颜色列名**：兼容 `亚马逊-DE：19,99 EUR`、`亚马逊-US：$1,299.00`、`亚马逊-JP：¥2,980` 以及第三方 ERP 纯数字价。
- **文案与搜索词上限**：德/法/意/西/英按 `75 + 125` 亮点结构，美/加/澳按 `140–200` 标准长标题；搜索词日本站 `500` 字节，其余站点 `249` 字节。
- **合规开关**：EU 四国（DE / FR / IT / ES）强制要求两个 GPSR 邮箱，非 EU 站点可选跳过（英国北爱尔兰 NI 配送场景在文档中显式提醒）。
- **模板表名与字面值**：自动适配 `Vorlage`（DE）、`Template`（US/UK/CA/AU）、`Modèle`（FR）、`テンプレート`（JP）等不同站点工作表。

## 16 个模块化 Skill 全景清单

包内并没有把所有逻辑塞进一个巨型脚本，而是拆成了 16 个职责清晰的 Skill：

| Skill 名称 | 所在环节 | 核心职责 |
|---|---|---|
| `amazon-de-pipeline-flash` | 主编排 | 14 节点总控、唯一权威 `口径.yaml`、9 份站点配置与核心脚本 |
| `erp-folder-pipeline` | 第 −1 步 | 入料整理：批量解压、改名、合并及第三方 ERP 自动适配 |
| `erp-product-table-patch-log` | 第 0 步 | 原始产品表体检、缺值排查与前置风控 |
| `amazon-variation-link-merging` | 第 1 步 | 同款变体两级召回合并大链接规则 |
| `amazon-variation-color-numbering` | 第 2 步 | 为同父体重复颜色自动加 `01# / 02#` 防撞前缀 |
| `erp-columns-builder` | 第 3 步 | 构造定价、划线价、自定义 SKU 等生成列 |
| `erp-de-markup-pricing` | 第 3 步子项 | 倍率 / 尾数 / 运费定价逻辑 |
| `custom-sku-prefix-columns` | 第 3 步子项 | 店铺/批次自定义 SKU 前缀列规则 |
| `amazon-de-listing-copy-v2` | 第 4 步 | 看图分类、种子词、标题/亮点/五点求解与合规校验 |
| `amazon-de-competitor-keywords` | 第 4 步 | 前台竞品反查词表分析 |
| `amazon-de-250-words-backfill` | 第 4.5 步 | 词表清洗、去重、违禁拦截与 250 词字节满载打包 |
| `amazon-de-sku-binding-map` | 第 5.5 步 | 生成 ERP ↔ 平台双向 `ImportSkuMap` 绑定表 |
| `amazon-flatfile-error-fix` | 第 6 步 | 上传报错解读、预检与定向回修 |
| `amazon-de-new-variant-fill` | 按需扩展 | 给线上已有大链接追加新变体 |
| `amazon-white-bg-main-image` | 主图辅助 | 白底主图检测与处理 |
| `amazon-aplus-studio` | 第 8 步（可选） | 读取产品表自动规划并渲染 5 张 A+ 模块图与文案 lint |

::: note 为什么目录名还叫 `amazon-de-*`？
这是为了向后兼容早期德国站版本保留的历史目录命名。目前底层核心已通过 `config/sites/*.json` 支持 9 大站点通用架构，计划在 `v2` 版本再统一规范目录前缀。
:::

## 工程化自保：`--doctor`、镜像校验与 CI 自动发版

为了防止改一处文档或脚本就把整条链改断，`amazon-listing-kit`（`v1.0.0`）内置了一套很扎实的自我保护机制：

1. **全包环境体检 7 项（`python install.py --doctor`）**：
   - Python `3.10+` 与 5 项依赖（`openpyxl / Pillow / numpy / scipy / opencv-python-headless`）检查；
   - 全包 73 个 `.py` 文件 `py_compile` 语法扫描；
   - 全部 `.json`、9 份站点配置、`口径.yaml` 与 `BUILD_INFO.json` 一致性校验；
   - 文档内显式路径引用断链扫描与写死本机 Python 绝对路径检查；
   - Skill YAML frontmatter、锁文件与残留 `legacy/` 目录检查；
   - **6 对镜像脚本 SHA-256 字节级一致性校验**（确保独立 skill 副本和主编排副本永不漂移）；
   - 回退站点正则（`_FALLBACK_SITE_SPECS`）与 `config/sites/*.json` 同步校验，以及 `examples/*.xlsx` 原始 XML 脱敏残留扫描。
2. **独立回归测试（`tests/test_regression.py`）**：
   - 纯标准库 `unittest` 覆盖 7 个关键边界用例：JP 零小数尾数配置、`adapt_erp` 欧式小数/单位/Cloudinary 逗号 URL、日语汉字关键词保留、SKU 剥离撞车非零退出、定价公式一致性、`precheck_flatfile` 对 `Quantity=0` 不误报、以及 `install.py --uninstall --dry-run` 不误删文件。
3. **双平台 CI + SemVer 自动发版**：
   - `.github/workflows/doctor.yml` 在 `ubuntu-latest` 与 `windows-latest` 双端矩阵自动运行体检、4 组演练表 smoke test 与回归测试，并已设为 `main` 分支保护必过项。
   - `.github/workflows/release.yml` 在推送 `v*` 标签时自动核对版本号、跑全检、打包 `amazon-listing-kit.zip` 与 `SHA256SUMS.txt` 并发布 GitHub Release。

下一篇：[【2】零命令小白上手指南：3 步配置与 6 套脱敏演练表实战](./零命令小白上手与演练指南.html)
