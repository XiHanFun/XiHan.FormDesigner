来源：https://form.docs.xihanfun.com/changelog

# 更新日志

只记录使用者能感知的变更，按 **新增 / 调整 / 优化 / 修复 / 移除** 排列，要动手的事写在各版的「升级须知」里。`@xihan-form/core`、`@xihan-form/runtime`、`@xihan-form/designer` 总是同一个版本号一起发布，逐包的完整记录见仓库里各包的 `CHANGELOG.md`。

## v1.2.0（2026-12-21）

面板改成选项卡，排版更紧凑，校验规则与联动规则各成一张选项卡。

::: warning 升级须知
- `@xihan-ui/*` 的 peer 范围改为 `^6.3.0`，宿主要把 XiHan.UI 一起升到 6.3.0 及以上
- 存下的面板布局照样读入，但左右两栏不再能单独收起某一块，同一栏里各面板的高度不再起作用
:::

- **调整** 设计器左、右、下三栏各一个面板，内容用选项卡翻页，选项卡可以拖到别的栏、调先后或浮出（见[面板与选项卡](./guide/designer#面板与选项卡)）
- **调整** 「校验规则」与「联动规则」从属性面板里移出来，与「属性」并排，可以各自换栏、浮出与隐藏（见[规则面板](./guide/designer#规则面板)）
- **调整** 属性面板排得更紧：标题排在控件左边，数字、开关与颜色两条并排
- **优化** 规则排得更紧：删除钮与规则名同一行，最小值与最大值并成一行

## v1.1.0（2026-12-01）

::: warning 升级须知
- `@xihan-ui/*` 的 peer 范围改为 `^6.0.1`，宿主要把 XiHan.UI 一起升到 6.0；自己用到 UI 的代码先运行 `npx -y @xihan-ui/cli migrate 5 6`，没改到的按 [UI 6.0 的升级须知](https://ui.docs.xihanfun.com/changelog#v6-0-0-2026-12-01)处理
:::

- **调整** 外观随 XiHan.UI 6.0 变化：树展开收起、列表增删换位有了过渡，多选树与列表改为行首勾选框，弹层从锚点一侧放大，面板关闭钮的叉缩到 12px

## v1.0.0（2026-11-08）

首个正式版，以原生 Web Components 交付，不绑定前端框架，需要 XiHan.UI 5.4.0 及以上。模板是纯 JSON，渲染器按模板渲染表单，设计器可视化编辑模板。

- **新增** `@xihan-form/core`：模板结构、自检、数据校验与联动求值，表达式引擎由宿主注入，纯 TypeScript，不依赖 DOM（见[模板结构](./guide/template)）
- **新增** `@xihan-form/runtime`：`<xh-form-renderer>` 按模板渲染表单，`createFormController` 不经界面取值与校验（见[渲染器](./guide/renderer)）
- **新增** `@xihan-form/designer`：`<xh-form-designer>` 可视化设计器，编辑字段、布局、校验与联动规则（见[设计器](./guide/designer)）
- **新增** 扩展点 `extensions`：登记种类、属性编辑器、规则、命令与面板（见[扩展](./guide/extensions)）
- **新增** 界面语言包：与 XiHan.UI 内建语言一一对应（见[文案](./guide/renderer#文案)）
