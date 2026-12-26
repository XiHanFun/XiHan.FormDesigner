---
'@xihan-form/runtime': patch
---

**修复** 子表、子表单新加的行里，带选项来源（`data.optionSource`）的字段没有选项。给了 `loadOptions` 时，加行与整份赋值多出来的字段实例各自加载一次，已有的行不再因为加行、挪行重新加载；加载途中删行、挪行，结果落到这一行现在的位置。宿主在加行后自己调 `reloadOptions(path)` 的写法可以删掉。
