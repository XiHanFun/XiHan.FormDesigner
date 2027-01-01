# @xihan-form/designer

## 1.4.0

### Minor Changes

- cc97bb0: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.4.0`，宿主要把 XiHan.UI 一起升到 6.4.0 及以上。设计器的确认框直接显示图标，不再垫圆底。

### Patch Changes

- Updated dependencies [cc97bb0]
  - @xihan-form/core@1.4.0
  - @xihan-form/runtime@1.4.0

## 1.3.0

### Patch Changes

- Updated dependencies [60f9d71]
- Updated dependencies [b1df3d2]
  - @xihan-form/runtime@1.3.0
  - @xihan-form/core@1.3.0

## 1.2.2

### Patch Changes

- 6aec760: **修复** 新手引导自动开始的时机：设计器放在还没有尺寸的容器里时不再提前开始，等显示出来才开始；从藏着到显示出来、引导自动开始时，页面不再报 `ResizeObserver loop completed with undelivered notifications`。
  - @xihan-form/core@1.2.2
  - @xihan-form/runtime@1.2.2

## 1.2.1

### Patch Changes

- 9acf03d: **修复** 按 Alt + F10 进入选中工具条时，焦点落在第一颗可用的按钮上。工具栏按钮的不可用状态随 XiHan.UI 改由 `aria-disabled` 表示，设计器照这个判断。
- 22cd0f5: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.3.1`，宿主要把 XiHan.UI 一起升到 6.3.1 及以上。撤销撤到底、重做到头时，焦点留在工具栏的按钮上，接着按快捷键照常起作用。
- Updated dependencies [22cd0f5]
  - @xihan-form/core@1.2.1
  - @xihan-form/runtime@1.2.1

## 1.2.0

### Minor Changes

- da648b1: **优化** 规则排得更紧：删除钮与规则名同一行，最小值与最大值并成一行，规则之间用细线隔开。
- 11979fd: **调整** 「校验规则」与「联动规则」从属性面板里的页签改成右栏里与「属性」并排的两张选项卡，不再一层套一层；可以各自换栏、浮出与隐藏，选中别的节点时停在翻开的那一页。没有选中单个节点、或选中的种类没有这类规则时写明原因。面板 id 是 `FORM_DESIGNER_PANELS.validation`、`FORM_DESIGNER_PANELS.linkage`，各有一条开关命令 `panel:validation`、`panel:linkage`。语言包新增 `validationHelp`、`linkageHelp`、`rulesNoSelection`、`rulesUnsupported`，`propertiesTab` 不再显示。
- b3a242c: **调整** `@xihan-ui/*` 的 peer 依赖范围升到 `^6.3.0`，宿主要把 XiHan.UI 一起升到 6.3.0 及以上。设计器的左、右、下三栏随之改成一栏一个面板，栏里的内容用选项卡翻页，选项卡可以拖到别的栏、调先后或浮出；属性面板的标题排在控件左边，数字、开关与颜色两条并排。以前存下的面板布局照样读入，同一栏里各面板的高度不再起作用。

### Patch Changes

- Updated dependencies [11979fd]
- Updated dependencies [b3a242c]
  - @xihan-form/runtime@1.2.0
  - @xihan-form/core@1.2.0

## 1.1.0

### Minor Changes

- 664a57f: **调整** 对 `@xihan-ui/*` 的对等依赖改为 `^6.0.1`，宿主要装 XiHan.UI 6.0 或更高的 6.x。宿主自己用到 UI 的代码按 UI 的 6.0 升级须知迁移，`npx -y @xihan-ui/cli migrate 5 6` 能改写其中大部分。表单与设计器自身的属性、事件与模板结构不变，外观随 UI 5.5 到 6.0 有几处变化：树的展开收起、列表增删与换位有了过渡，多选的树与列表改为行首勾选框，弹层从贴着锚点的那条边放大，面板关闭钮的叉收到 12px。

### Patch Changes

- Updated dependencies [664a57f]
  - @xihan-form/core@1.1.0
  - @xihan-form/runtime@1.1.0

## 1.0.0

### Major Changes

- 024fc70: **新增** 首次发布，以原生 Web Components 交付，不绑定前端框架。

  - `@xihan-form/core`：表单模板的结构（字段、布局容器、子表单与子表、静态元素，校验与联动规则，表单设置）、种类登记表与属性描述、模板自检与问题码、按模板检查表单数据、联动求值、模板的编辑操作与复制粘贴片段的检查。表达式由宿主注入的引擎求值，纯 TypeScript，不依赖 DOM。
  - `@xihan-form/runtime`：`<xh-form-renderer>` 按模板渲染表单：字段、布局、列表、校验与联动，选项与附件经 `loadOptions`、`uploadFile` 交给宿主，整表只读与禁用；`createFormController` 不经界面取值、联动与校验；与 XiHan.UI 内建语言一一对应的界面语言包（`@xihan-form/runtime/locale`）。
  - `@xihan-form/designer`：`<xh-form-designer>` 可视化设计器，包括以带种类图标的方形卡片列出的物料，画布上的拖放、选择、选中工具条、拖动工具、键盘编辑与复制粘贴，属性面板（属性、校验规则、联动规则三个页签，表达式边输入边检查），问题列表，按树列出模板内容的页面结构（能多选，与画布是同一份选择），面板的停靠、浮出与显隐（布局随设置保存），最上一条菜单栏（文件、编辑、视图、帮助四张菜单，F10 进出，宿主的命令挂得进来，宿主的模板标题放在菜单栏正中、保存状态放在状态栏右端），预览态与预览宽度，撤销重做（每一步带随语言切换的说明，历史记录面板列出各步、选一步就跳过去，宿主经 historyState、goToHistory、clearHistory 与 history-change 读写，步数上限 historyLimit），状态栏，设置对话框（基础、语言、布局、工具栏、帮助、快捷键与关于七页：主题与主题色只作用于设计器，主题色有跟随页面、八种预设与自定义颜色；界面语言可以单独选，同样只作用于设计器；工具栏的按钮可以藏起、换先后与分组；开发者模式与渲染调试日志；版本常量 FORM_DESIGNER_VERSION），按 `draftKey` 在本机自动保存的草稿（下次装进同一个模板时问恢复还是丢弃），第一次打开时自动开始的新手引导（autoTour、startTour() 与 tour-end，走完后记在设置里），以及开发者模式下整份模板的 JSON 编辑框（openJsonEditor()，应用后作为一步可撤销）。种类、渲染方式、编辑方式、属性编辑器、模板规则、命令、面板、物料来源、设置分区、引导步骤、菜单栏的菜单、「关于」页的几行与种类图标都能经 `extensions` 登记。

### Minor Changes

- 382207b: **新增** `<xh-form-designer>` 的 `closable`（同名特性）：在菜单栏最右端显示关闭钮，按下时设计器派发 `close`，由宿主关掉或回到列表，有未保存的修改时由宿主先问；缺省不显示。

### Patch Changes

- d821680: **修复** 设计器画布上，带问题的节点与区域现在有常驻的问题标记。以前问题只列在问题面板里，画布上看不出哪个字段、哪个区域有问题。现在节点外框与区域带 `data-issue`（`error` 或 `warning`），按落在它上面最严重的一级在右上角画一颗圆点；校验规则、联动规则上的问题标在规则所在的节点上。选中、悬停、页面结构高亮和只读时圆点都在，问题消失后随之去掉。
- bdd4b38: **调整** 设计器改模板时画布只重排变了的节点，其余节点原样保留，逐字改属性、放下拖动的节点不再整张画布重建。拖栅格一列的跨度时，拖动中只在画布上画出新跨度，松手才写进模板：`schema` 与属性面板在松手后才变，`schema-change` 的操作只有最终那一条 `setRegionProperty`；拖回原来的跨度再松手不留步。
- 402fc80: **调整** 对 `@xihan-ui/*` 的对等依赖改为 `^5.4.0`，宿主要装 XiHan.UI 5.4.0 或更高的 5.x。表单与设计器的外观随 UI 变化：缺省品牌色换成偏紫的靛蓝，要保留原来的蓝色，在主题根上写 `data-brand="indigo"`；圆角、聚焦环与面板分组的箭头位置都有调整，折叠面板容器改为无底无边的样式、箭头排在标题前；「按钮组」字段选中的选项，工具栏的设计 / 预览切换，问题面板的筛选和属性面板里的按钮组，选中项都改为实心主色、字反白。工具栏钮的提示压在下拉或菜单上面时，按空白处会一并收起；按下带提示的钮后，提示不再重新弹出。
- Updated dependencies [b2b41ab]
- Updated dependencies [024fc70]
- Updated dependencies [402fc80]
  - @xihan-form/runtime@1.0.0
  - @xihan-form/core@1.0.0

## 1.0.0-rc.2

### Minor Changes

- 3af1db8: **新增** `<xh-form-designer>` 的 `closable`（同名特性）：在菜单栏最右端显示关闭钮，按下时设计器派发 `close`，由宿主关掉或回到列表，有未保存的修改时由宿主先问；缺省不显示。

### Patch Changes

- 9530c98: **调整** 设计器改模板时画布只重排变了的节点，其余节点原样保留，逐字改属性、放下拖动的节点不再整张画布重建。拖栅格一列的跨度时，拖动中只在画布上画出新跨度，松手才写进模板：`schema` 与属性面板在松手后才变，`schema-change` 的操作只有最终那一条 `setRegionProperty`；拖回原来的跨度再松手不留步。
- 03461c2: **调整** 对 `@xihan-ui/*` 的对等依赖改为 `^5.1.0`，宿主要装 XiHan.UI 5.1.0 或更高的 5.x。
- Updated dependencies [03461c2]
  - @xihan-form/core@1.0.0-rc.2
  - @xihan-form/runtime@1.0.0-rc.2

## 1.0.0-rc.1

### Major Changes

- 965bbfe: **新增** 首次发布，以原生 Web Components 交付，不绑定前端框架。

  - `@xihan-form/core`：表单模板的结构（字段、布局容器、子表单与子表、静态元素，校验与联动规则，表单设置）、种类登记表与属性描述、模板自检与问题码、按模板检查表单数据、联动求值、模板的编辑操作与复制粘贴片段的检查。表达式由宿主注入的引擎求值，纯 TypeScript，不依赖 DOM。
  - `@xihan-form/runtime`：`<xh-form-renderer>` 按模板渲染表单：字段、布局、列表、校验与联动，选项与附件经 `loadOptions`、`uploadFile` 交给宿主，整表只读与禁用；`createFormController` 不经界面取值、联动与校验；与 XiHan.UI 内建语言一一对应的界面语言包（`@xihan-form/runtime/locale`）。
  - `@xihan-form/designer`：`<xh-form-designer>` 可视化设计器，包括以带种类图标的方形卡片列出的物料，画布上的拖放、选择、选中工具条、拖动工具、键盘编辑与复制粘贴，属性面板（属性、校验规则、联动规则三个页签，表达式边输入边检查），问题列表，按树列出模板内容的页面结构（能多选，与画布是同一份选择），面板的停靠、浮出与显隐（布局随设置保存），最上一条菜单栏（文件、编辑、视图、帮助四张菜单，F10 进出，宿主的命令挂得进来，宿主的模板标题放在菜单栏正中、保存状态放在状态栏右端），预览态与预览宽度，撤销重做（每一步带随语言切换的说明，历史记录面板列出各步、选一步就跳过去，宿主经 historyState、goToHistory、clearHistory 与 history-change 读写，步数上限 historyLimit），状态栏，设置对话框（基础、语言、布局、工具栏、帮助、快捷键与关于七页：主题与主题色只作用于设计器，主题色有跟随页面、八种预设与自定义颜色；界面语言可以单独选，同样只作用于设计器；工具栏的按钮可以藏起、换先后与分组；开发者模式与渲染调试日志；版本常量 FORM_DESIGNER_VERSION），按 `draftKey` 在本机自动保存的草稿（下次装进同一个模板时问恢复还是丢弃），第一次打开时自动开始的新手引导（autoTour、startTour() 与 tour-end，走完后记在设置里），以及开发者模式下整份模板的 JSON 编辑框（openJsonEditor()，应用后作为一步可撤销）。种类、渲染方式、编辑方式、属性编辑器、模板规则、命令、面板、物料来源、设置分区、引导步骤、菜单栏的菜单、「关于」页的几行与种类图标都能经 `extensions` 登记。

### Patch Changes

- Updated dependencies [965bbfe]
  - @xihan-form/core@1.0.0-rc.1
  - @xihan-form/runtime@1.0.0-rc.1
