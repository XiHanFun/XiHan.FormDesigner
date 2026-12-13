---
name: xihan-form-changelog-collect
description: 收集 XiHan.FormDesigner 两个版本或引用之间使用者能感知的变化、核对变更集或更新文档站 docs/changelog.md 时使用。适用于“整理更新日志”“这版改了什么”“补 changelog”；它不提升版本、不消费变更集，也不发布 npm 包。
---

# XiHan.FormDesigner 变更日志整理

## 事实源

- 用户指定的起止标签或提交；没给终点用当前 HEAD，没给起点先提出最近的 `v*` 标签供确认。
- `git log <from>..<to>`、实际 diff、`form/.changeset/*.md`（预发布期间用过的记在 `form/.changeset/pre.json` 的 `changesets` 里，文件留着）。
- 三个包的 `CHANGELOG.md`（由 VersionUpgrade 从变更集生成，不手改）与 `docs/changelog.md` 现有的写法。

## 收录规则

- 只收 `@xihan-form/core`、`@xihan-form/runtime`、`@xihan-form/designer` 的使用者能感知的变化：公开 API、元素的属性 / 事件 / 方法 / 部件、模板结构、扩展点、样式外观、语言包文案、问题码。
- CI、门禁、测试、文档站、playground、构建与发版脚本、README 不收，除非改变了发布物或用法。
- 只在开发分支上出现过的写法、没有使用者会直接用到的导出不收。
- 每条写使用者得到什么、要做什么，官方平实口径，不写内部步骤。
- 包名、属性、事件、导出与问题码用反引号。
- 同一变化跨 core、runtime、designer 时合成一条使用者能看到的结果，不拆成实现清单。

## 写法

读者是宿主应用的开发者，只写他们得到什么、要改什么，简明扼要。

- 每版一节 `## v<版本>（YYYY-MM-DD）`，日期写计划发布的那天。依次写：一两句概述（条目少的版本不写）、升级须知、改名对照、条目。
- 条目以加粗的类别开头，按 **新增 / 调整 / 优化 / 修复 / 移除** 的顺序排列，不穿插；类别后面先写包名、元素名或字段种类。
- 一条只写一个结果，一行写完，尽量不超过 80 个字（末尾的链接不计）；同一个包或元素的几处小修复合并成一条。
- 不写原因、实现过程和「此前怎样、现在怎样」的长对比，不复制变更集正文。性能只给前后两个数字。
- 「升级须知」用 `::: warning 升级须知`，只放要动手的事，每条写「改了什么 + 怎么改」，给出旧写法与新写法；模板结构变了写明存量模板怎么读进来，`@xihan-ui/*` 的 peer 范围变了写明宿主要一起升。没有要动手的事就不写这一栏，已写进须知的变化不在条目里重复。
- 成批改名（约 10 处以上）放进 `::: details 改名对照` 的表格，按旧名、新名两列列出，更细的指向各包 CHANGELOG。
- 提示块不互相嵌套：GitHub Release 的说明由 `form/scripts/release/release-notes.mjs` 从这一节转出，只认一层。
- 需要读文档才会用的新能力，条目末尾附站内相对链接，如 `（见[校验与联动](./guide/validation)）`，转成 Release 说明时会换成完整地址。

## 写进文档站

三个包锁步同版，`docs/changelog.md` 一版一节，不按包分开写；发布推迟了另起一笔改日期。这一页由人在升版本的同一笔里补，导航上的版本号取 core 的版本，不用另改。

本技能只整理与核对，不运行 VersionUpgrade、`changeset version`，不删变更集，不改版本号；那些归 `xihan-form-version-release`。
