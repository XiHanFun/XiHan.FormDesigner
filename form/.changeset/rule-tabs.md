---
'@xihan-form/runtime': minor
'@xihan-form/designer': minor
---

**调整** 「校验规则」与「联动规则」从属性面板里的页签改成右栏里与「属性」并排的两张选项卡，不再一层套一层；可以各自换栏、浮出与隐藏，选中别的节点时停在翻开的那一页。没有选中单个节点、或选中的种类没有这类规则时写明原因。面板 id 是 `FORM_DESIGNER_PANELS.validation`、`FORM_DESIGNER_PANELS.linkage`，各有一条开关命令 `panel:validation`、`panel:linkage`。语言包新增 `validationHelp`、`linkageHelp`、`rulesNoSelection`、`rulesUnsupported`，`propertiesTab` 不再显示。
