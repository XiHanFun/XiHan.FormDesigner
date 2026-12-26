/*
 * Copyright (c) 2021-Present XiHanFun and contributors.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 */

// 文件字段：可编辑时只建 `xh-file-upload` 宿主，投放区、表单影子与按文件铺的每一行都由元素按标准结构生成；
// 只读时在元素里写部件，只有文件列表，没有投放区与移除钮，元素随之撤掉自己生成的那一套，转回可编辑时再铺回来。
// 表单值是附件记录 `{ id, name, size?, type?, url? }[]`，即 UI 的 remoteFiles；
// 上传交给宿主的 uploadFile，返回带 id 的结果后文件转成附件记录，经 remote-files-change 写回字段值。
// 本地待传的文件列表 files 由本字段受控、经 files-change 写回元素，不经表单字段组读写字段值。

import type { JsonValue } from '@xihan-ui/core/json'
import type { FileUploadRemoteFile, FileUploadRequest } from '@xihan-ui/headless'
import type { FieldRenderer, FieldRendererContext } from '../types'
import type { ContextRef } from './shared'
import { jsonEquals } from '@xihan-ui/core/json'
import { toSafeLinkHref } from '@xihan-ui/core/url'
import { assign, attr, host, make, numberOf, stringOf, text } from '../dom'
import { on, paintCommon } from './shared'

/** 字段值里的附件记录；缺 id 或 name 的项不算附件。 */
function recordsOf(value: JsonValue | undefined): FileUploadRemoteFile[] {
  if (!Array.isArray(value))
    return []
  return value.flatMap((item) => {
    if (item === null || typeof item !== 'object' || Array.isArray(item) || typeof item.id !== 'string' || typeof item.name !== 'string')
      return []
    const record: FileUploadRemoteFile = { id: item.id, name: item.name }
    if (typeof item.size === 'number')
      record.size = item.size
    if (typeof item.type === 'string')
      record.type = item.type
    if (typeof item.url === 'string')
      record.url = item.url
    return [record]
  })
}

/** 附件记录写成 JSON：没有的键不写。 */
function valueOf(files: readonly FileUploadRemoteFile[]): JsonValue {
  return files.map((file) => {
    const record: Record<string, JsonValue> = { id: file.id, name: file.name }
    if (file.size !== undefined)
      record.size = file.size
    if (file.type !== undefined)
      record.type = file.type
    if (file.url !== undefined)
      record.url = file.url
    return record
  })
}

/** 只读时写进 `xh-file-upload` 的部件。 */
interface FileListView {
  /** 根部件。 */
  readonly root: HTMLElement
  /** 按文件刷新：`linked` 每个文件一项，写着它的名字是不是链接；一个都没有时显示空态。 */
  readonly update: (linked: readonly boolean[], context: FieldRendererContext) => void
}

/** 列表的一行：缩略图、文件名、大小与传输进度，文字由元素按文件填；`linked` 时文件名里是链接。 */
function createFileRow(doc: Document, linked: boolean): HTMLElement {
  const row = make(doc, 'div', 'item')
  const name = make(doc, 'span', 'item-name')
  if (linked)
    name.append(make(doc, 'a', 'item-link'))
  row.append(make(doc, 'div', 'item-preview'), name, make(doc, 'span', 'item-size-text'), make(doc, 'div', 'item-progress'))
  return row
}

/** 建只读时的部件：藏起的文件输入，加上文件列表或一句空态；列表以字段的标签作名字。 */
function createFileListView(doc: Document): FileListView {
  const root = make(doc, 'div', 'root')
  const input = make(doc, 'input', 'hidden-input', { hidden: '' })
  const list = make(doc, 'div', 'list')
  const empty = host(doc, 'xh-typography')
  const emptyRoot = make(doc, 'div', 'root')
  const emptyText = make(doc, 'span', 'text', { variant: 'muted' })
  emptyRoot.append(emptyText)
  empty.append(emptyRoot)
  root.append(input)
  const rows: { element: HTMLElement, linked: boolean }[] = []
  return {
    root,
    update: (linked, context) => {
      attr(list, 'aria-label', stringOf(context.node.basic.label) || undefined)
      assign(empty, 'size', context.size)
      text(emptyText, context.translations.filesEmpty)
      linked.forEach((value, index) => {
        const current = rows[index]
        if (current?.linked === value)
          return
        const element = createFileRow(doc, value)
        if (current === undefined)
          list.append(element)
        else
          current.element.replaceWith(element)
        rows[index] = { element, linked: value }
      })
      for (const row of rows.splice(linked.length))
        row.element.remove()
      const shown = linked.length === 0 ? empty : list
      if (root.lastElementChild !== shown)
        root.replaceChildren(input, shown)
    },
  }
}

/**
 * 文件：`xh-file-upload`，类型与个数取 `accept`、`maxFiles`；投放区的说明取表单语言包的 fileDropzone。
 * 只读时只列出文件，有安全地址的是链接，还在传的带进度；一个都没有时显示 filesEmpty。
 */
export const fileField: FieldRenderer = (context) => {
  const element = host(context.document, 'xh-file-upload')
  const data = context.node.data
  assign(element, 'accept', stringOf(data.accept))
  assign(element, 'maxFiles', numberOf(data.maxFiles))
  const ref: ContextRef = { current: context }
  let recorded: JsonValue | undefined
  let dropzone: string | undefined
  let files: readonly File[] = []
  let view: FileListView | undefined
  const paintReadOnly = (): void => {
    if (!ref.current.state.readOnly) {
      view?.root.remove()
      return
    }
    view ??= createFileListView(ref.current.document)
    view.update([...recordsOf(ref.current.value).map(record => toSafeLinkHref(record.url) !== undefined), ...files.map(() => false)], ref.current)
    if (view.root.parentNode !== element)
      element.append(view.root)
  }
  const upload = (request: FileUploadRequest): ReturnType<NonNullable<FieldRendererContext['uploadFile']>> => ref.current.uploadFile?.(request)
  assign(element, 'files', files)
  on<{ files: File[] }>(element, 'files-change', (detail) => {
    files = detail.files
    assign(element, 'files', files)
    paintReadOnly()
  })
  on<{ files: FileUploadRemoteFile[] }>(element, 'remote-files-change', detail => ref.current.setValue(valueOf(detail.files)))
  const update = (next: FieldRendererContext): void => {
    ref.current = next
    paintCommon(element, next)
    if (next.translations.fileDropzone !== dropzone) {
      dropzone = next.translations.fileDropzone
      assign(element, 'translations', { dropzone })
    }
    assign(element, 'upload', next.uploadFile === undefined ? undefined : upload)
    if (recorded === undefined || !jsonEquals(recorded, next.value ?? null)) {
      recorded = next.value ?? null
      assign(element, 'remoteFiles', recordsOf(next.value))
    }
    paintReadOnly()
  }
  update(context)
  return { element, update }
}
