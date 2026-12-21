/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 整页预览（/preview）里的设计器：打开一份出差申请表单，可以直接拖字段、改属性、配校验与联动，也能切到预览填写。页面没有接后端，修改不保存。

import { defineFormDesigner } from '@xihan-form/designer'
import { schema, values } from '../templates/travel'
import '@xihan-ui/styles/index.css'
import '@xihan-ui/designer-shell/style.css'
import '@xihan-form/runtime/style.css'
import '@xihan-form/designer/style.css'

defineFormDesigner()

export function mount(host: HTMLElement): () => void {
  const designer = document.createElement('xh-form-designer')
  designer.schema = schema
  designer.previewValues = values
  // 设置不存盘，每次打开都是第一次：新手引导从「帮助」菜单开始
  designer.autoTour = false
  // 与文档页上的设计器各用一个草稿键，打开自动保存时草稿不串
  designer.draftKey = 'docs-preview'

  // slot="menubar-center" 的标题在菜单栏正中，slot="status-end" 的说明在状态栏右端
  const title = document.createElement('span')
  title.slot = 'menubar-center'
  title.textContent = '出差申请'
  const status = document.createElement('span')
  status.slot = 'status-end'
  status.textContent = '在线预览，修改不会保存'
  designer.append(title, status)

  host.append(designer)
  return () => host.replaceChildren()
}
