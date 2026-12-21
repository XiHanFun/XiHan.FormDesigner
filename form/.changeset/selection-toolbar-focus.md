---
'@xihan-form/designer': patch
---

**修复** 按 Alt + F10 进入选中工具条时，焦点落在第一颗可用的按钮上。工具栏按钮的不可用状态随 XiHan.UI 改由 `aria-disabled` 表示，设计器照这个判断。
