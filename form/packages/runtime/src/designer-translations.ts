/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 表单设计器的文案键与缺省英文文案：类型放在 runtime，与渲染器的文案同一份语言包，并补进 UI 的 XhTranslationOverrides。

import type { FormSchemaIssue } from '@xihan-form/core'
import { ENGLISH_DESIGNER_LOCALE } from './designer-english'
import { formDesignerTranslations } from './locale/types'

/** 撤销历史里一步的说明。name 是显示名：节点写「种类 · 数据键」，属性写属性名，规则写规则种类或联动动作，区域写所在容器；count 是个数。 */
export interface FormHistoryTranslations {
  /** 添加一个节点。 */
  readonly addNode: (name: string) => string
  /** 添加几个节点。 */
  readonly addNodes: (count: number) => string
  /** 删除一个节点。 */
  readonly removeNode: (name: string) => string
  /** 删除几个节点。 */
  readonly removeNodes: (count: number) => string
  /** 移动一个节点。 */
  readonly moveNode: (name: string) => string
  /** 移动几个节点。 */
  readonly moveNodes: (count: number) => string
  /** 改了一项属性、区域属性、表单设置或数据键。 */
  readonly editProperty: (name: string) => string
  /** 添加一条校验或联动规则。 */
  readonly addRule: (name: string) => string
  /** 删除一条规则。 */
  readonly removeRule: (name: string) => string
  /** 修改一条规则。 */
  readonly editRule: (name: string) => string
  /** 调整一条规则的顺序。 */
  readonly moveRule: (name: string) => string
  /** 给容器添加一个区域。 */
  readonly addRegion: (name: string) => string
  /** 删除容器的一个区域。 */
  readonly removeRegion: (name: string) => string
  /** 删除几个区域。 */
  readonly removeRegions: (count: number) => string
  /** 调整容器里一个区域的顺序。 */
  readonly moveRegion: (name: string) => string
  /** 改了某个扩展的数据；id 是扩展的 id。 */
  readonly editExtensionData: (id: string) => string
  /** 在 JSON 编辑框里改完、整份换上。 */
  readonly replaceDocument: string
}

/** 新手引导里表单自己的几步：标题与说明。 */
export interface FormTourTranslations {
  /** 页面结构面板。 */
  readonly outlineTitle: string
  readonly outlineDescription: string
  /** 属性面板里的校验规则与联动规则两页。 */
  readonly rulesTitle: string
  readonly rulesDescription: string
  /** 工具栏的预览；说明里带一句「视图」菜单里也能切换设计与预览、换预览宽度。 */
  readonly previewTitle: string
  readonly previewDescription: string
}

/** 设置对话框「帮助」「关于」两页里表单自己的文字。 */
export interface FormHelpTranslations {
  /** 「关于」页的产品名。 */
  readonly product: string
  /** 「帮助」页的说明，一项一段。 */
  readonly notes: readonly string[]
  /** 「帮助」页打开文档的钮。 */
  readonly docs: string
}

/** 快捷键表里不是命令的按键（归「本设计器」那一组）。 */
export interface FormKeyTranslations {
  /** ↑ ↓：选上一个、下一个同级。 */
  readonly selectSibling: string
  /** Alt + ↑ ↓：在同级里上移、下移。 */
  readonly moveSibling: string
  /** Enter：选中容器里第一个节点。 */
  readonly selectChild: string
  /** Esc：选中上一级。 */
  readonly selectParent: string
  /** Shift + F10 或菜单键：打开右键菜单。 */
  readonly contextMenu: string
}

/** 表单设计器的文案：无参的是字符串，带参的是函数。 */
export interface FormDesignerTranslations {
  /** 设计器的可访问名。 */
  readonly label: string
  /** 画布的可访问名。 */
  readonly canvas: string
  /** 物料面板的标题。 */
  readonly palette: string
  /** 属性面板的标题。 */
  readonly properties: string
  /** 问题列表的标题。 */
  readonly issues: string
  /** 物料面板的帮助。 */
  readonly paletteHelp: string
  /** 属性面板的帮助。 */
  readonly propertiesHelp: string
  /** 校验规则面板的帮助。 */
  readonly validationHelp: string
  /** 联动规则面板的帮助。 */
  readonly linkageHelp: string
  /** 问题列表的帮助。 */
  readonly issuesHelp: string
  /** 选中上一级命令。 */
  readonly selectParent: string
  /** 上移命令。 */
  readonly moveUp: string
  /** 下移命令。 */
  readonly moveDown: string
  /** 清空命令。 */
  readonly clear: string
  /** 预览宽度这组按钮的可访问名。 */
  readonly previewWidth: string
  /** 全宽。 */
  readonly widthFull: string
  /** 平板宽度。 */
  readonly widthTablet: string
  /** 手机宽度。 */
  readonly widthPhone: string
  /** 状态栏：什么都没选中时写表单里的字段数。 */
  readonly statusFields: (count: number) => string
  /** 状态栏：选中多项时写已选的个数。 */
  readonly statusSelected: (count: number) => string
  /** @deprecated 「属性」选项卡的文字取 `properties`，这一条不再显示。 */
  readonly propertiesTab: string
  /** 校验规则面板的标题。 */
  readonly validationTab: string
  /** 联动规则面板的标题。 */
  readonly linkageTab: string
  /** 画布为空时的提示。 */
  readonly emptyCanvas: string
  /** 区域为空时的提示。 */
  readonly emptyRegion: string
  /** 什么都没选时属性区的标题。 */
  readonly settings: string
  /** 画布上选中节点的标签，如「单行文本 · name」。 */
  readonly nodeTag: (kind: string, key: string | undefined) => string
  /** 物料分类名，按种类的 category。 */
  readonly category: (category: string) => string
  /** 种类名，按 kind。 */
  readonly kind: (kind: string) => string
  /** 属性分组名：basic / data / appearance / region / settings。 */
  readonly group: (group: string) => string
  /** 属性名：先按「种类:分组.名」，再按「分组.名」，最后按名查。 */
  readonly property: (kind: string, group: string, name: string) => string
  /** select 选项的文案，按属性名与选项值。 */
  readonly option: (name: string, value: string) => string
  /** 校验规则种类名。 */
  readonly ruleKind: (kind: string) => string
  /** 联动动作名。 */
  readonly linkageAction: (action: string) => string
  /** 新增规则的按钮。 */
  readonly addRule: string
  /** 删除规则的按钮。 */
  readonly removeRule: string
  /** 规则的「提示」输入框。 */
  readonly ruleMessage: string
  /** 联动规则的「条件」输入框。 */
  readonly ruleWhen: string
  /** 联动赋值的「取值」输入框。 */
  readonly ruleValue: string
  /** 规则的「最小值」输入框。 */
  readonly ruleMin: string
  /** 规则的「最大值」输入框。 */
  readonly ruleMax: string
  /** 正则规则的「正则」输入框。 */
  readonly rulePattern: string
  /** 正则规则的「标志」输入框。 */
  readonly ruleFlags: string
  /** 表达式规则的「表达式」输入框。 */
  readonly ruleExpression: string
  /** 联动规则的「动作」选择框。 */
  readonly ruleAction: string
  /** 还没有规则时的提示。 */
  readonly noRules: string
  /** 校验规则、联动规则面板：没有选中单个组件时的提示。 */
  readonly rulesNoSelection: string
  /** 校验规则、联动规则面板：选中的组件没有这类规则时的提示。 */
  readonly rulesUnsupported: string
  /** 表达式补全里运行时变量 `$value` 的说明。 */
  readonly variableValue: string
  /** 表达式补全里运行时变量 `$row` 的说明。 */
  readonly variableRow: string
  /** 表达式补全里运行时变量 `$index` 的说明。 */
  readonly variableIndex: string
  /** 表格布局右键菜单：合并单元格。 */
  readonly mergeCells: string
  /** 表格布局右键菜单：拆分单元格。 */
  readonly splitCell: string
  /** 表格布局右键菜单：在上方插入行。 */
  readonly insertRowAbove: string
  /** 表格布局右键菜单：在下方插入行。 */
  readonly insertRowBelow: string
  /** 表格布局右键菜单：在左侧插入列。 */
  readonly insertColumnLeft: string
  /** 表格布局右键菜单：在右侧插入列。 */
  readonly insertColumnRight: string
  /** 表格布局右键菜单：删除行。 */
  readonly removeRow: string
  /** 表格布局右键菜单：删除列。 */
  readonly removeColumn: string
  /** 页面结构里栅格的一列，n 从 1 起。 */
  readonly outlineColumn: (n: number) => string
  /** 页面结构里表格布局的一格，行与列从 1 起。 */
  readonly outlineCell: (row: number, column: number) => string
  /** 页面结构里没有标题的区域，n 从 1 起。 */
  readonly outlineRegion: (n: number) => string
  /** 撤销历史里各步的说明。 */
  readonly history: FormHistoryTranslations
  /** 新手引导里表单自己的几步。 */
  readonly tour: FormTourTranslations
  /** 设置对话框「帮助」「关于」两页里表单自己的文字。 */
  readonly help: FormHelpTranslations
  /** 快捷键表里不是命令的按键。 */
  readonly keys: FormKeyTranslations
  /** 问题列表里结构问题的来源小标签。 */
  readonly sourceStructure: string
  /** 问题列表里数据绑定问题的来源小标签。 */
  readonly sourceBinding: string
  /** 数据键不在宿主数据模型里。 */
  readonly unboundKey: (key: string) => string
  /** 模板结构问题的说明，按问题码与参数；扩展给出的问题码先取扩展的 issueText，都没有时显示问题码本身。 */
  readonly issue: (issue: FormSchemaIssue) => string
}

/** 表单设计器的缺省文案：英文，与其余语言同一张表组出，种类、属性与选项写可读的名字。 */
export const DEFAULT_FORM_DESIGNER_TRANSLATIONS: FormDesignerTranslations = /* @__PURE__ */ Object.freeze(formDesignerTranslations(ENGLISH_DESIGNER_LOCALE))

declare module '@xihan-ui/web-components' {
  interface XhTranslationOverrides {
    'xh-form-designer'?: Partial<FormDesignerTranslations>
  }
}
