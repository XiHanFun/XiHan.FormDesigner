// @vitest-environment jsdom

import type { DesignerTourStepView, XhDesignerTourElement } from '@xihan-ui/designer-shell'
import type { FormDesignerContext, FormDesignerEventMap, XhFormDesigner } from '../src'
import { createDocument, createFormModel, createNode } from '@xihan-form/core'
import { DEFAULT_FORM_DESIGNER_TRANSLATIONS } from '@xihan-form/runtime'
import { createIdAllocator, DesignerExtensionError } from '@xihan-ui/designer-kit'
import { defineXhElements } from '@xihan-ui/web-components/define'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createFormDesignerModel, defineFormDesigner, FORM_COMMANDS, FORM_DESIGNER_TAG } from '../src'

defineXhElements()
defineFormDesigner()

Element.prototype.scrollIntoView ??= function scrollIntoView() {}

const registry = createFormModel().registry
const mounted: Element[] = []

afterEach(() => {
  for (const element of mounted.splice(0))
    element.remove()
  vi.unstubAllGlobals()
})

/** jsdom 不排版：给画布一个宽度。 */
function setCanvasWidth(designer: XhFormDesigner, width: number): void {
  Object.defineProperty(designer.querySelector('[data-part="canvas"]')!, 'clientWidth', { configurable: true, value: width })
}

/** 给设计器自己一个尺寸、给画布一个宽度，当作设计器显示着。 */
function place(designer: XhFormDesigner): void {
  Object.defineProperties(designer, { clientWidth: { configurable: true, value: 1200 }, clientHeight: { configurable: true, value: 600 } })
  setCanvasWidth(designer, 800)
}

/** 假的 ResizeObserver：用例调 resize(target) 时，通知观察着 target 的那几个。 */
function stubResizeObserver(): (target: Element) => void {
  const observers: { readonly targets: Set<Element>, readonly notify: () => void }[] = []
  vi.stubGlobal('ResizeObserver', class {
    readonly #targets = new Set<Element>()
    constructor(callback: ResizeObserverCallback) {
      observers.push({ targets: this.#targets, notify: () => callback([], this as unknown as ResizeObserver) })
    }

    observe(target: Element): void {
      this.#targets.add(target)
    }

    unobserve(target: Element): void {
      this.#targets.delete(target)
    }

    disconnect(): void {
      this.#targets.clear()
    }
  })
  return target => observers.filter(observer => observer.targets.has(target)).forEach(observer => observer.notify())
}

/** 等到下一帧。 */
function nextFrame(): Promise<void> {
  return new Promise(resolve => window.requestAnimationFrame(() => resolve()))
}

async function settle(designer: XhFormDesigner): Promise<void> {
  await designer.updateComplete
  await designer.querySelector('xh-designer-frame')!.updateComplete
  // 自动开始排在这一轮更新落定之后
  await Promise.resolve()
}

async function mount(setup: (designer: XhFormDesigner) => void = () => {}): Promise<XhFormDesigner> {
  const designer = window.document.createElement(FORM_DESIGNER_TAG)
  designer.schema = { ...createDocument(), children: [createNode(registry, 'text', createIdAllocator('t'), { key: 'name' })] }
  setup(designer)
  window.document.body.append(designer)
  mounted.push(designer)
  await settle(designer)
  return designer
}

/** 设计器显示出来，再走一轮更新。 */
async function show(designer: XhFormDesigner): Promise<XhFormDesigner> {
  place(designer)
  designer.requestUpdate()
  await settle(designer)
  return designer
}

function tourOf(designer: XhFormDesigner): XhDesignerTourElement {
  return designer.querySelector('xh-designer-tour')!
}

function ids(steps: readonly { readonly id: string }[] | undefined): string[] {
  return (steps ?? []).map(step => step.id)
}

function events<K extends keyof FormDesignerEventMap>(target: EventTarget, type: K): FormDesignerEventMap[K]['detail'][] {
  const out: FormDesignerEventMap[K]['detail'][] = []
  target.addEventListener(type, event => out.push((event as FormDesignerEventMap[K]).detail))
  return out
}

describe('新手引导', () => {
  it('内置扩展登记表单的三步；步骤 id 与别人重名或用了 shell. 前缀时抛 DesignerExtensionError', () => {
    expect(ids(createFormDesignerModel([]).tourSteps)).toEqual(['form.outline', 'form.rules', 'form.preview'])
    const step = (id: string): { id: string, title: string, description: string } => ({ id, title: 'T', description: 'D' })
    expect(ids(createFormDesignerModel([{ id: '@acme/tour', tourSteps: [step('@acme/tour.extra')] }]).tourSteps).at(-1)).toBe('@acme/tour.extra')
    expect(() => createFormDesignerModel([{ id: '@acme/tour', tourSteps: [step('form.outline')] }])).toThrow(DesignerExtensionError)
    expect(() => createFormDesignerModel([{ id: '@acme/tour', tourSteps: [step('shell.mine')] }])).toThrow(DesignerExtensionError)
  })

  it('交给引导零件的各步按此刻的文案取好文字；只读时不讲校验联动那一步', async () => {
    const designer = await mount(element => element.autoTour = false)
    const tour = tourOf(designer)
    expect(tour.frame).toBe(designer.querySelector('xh-designer-frame'))
    const steps = tour.steps as readonly DesignerTourStepView[]
    expect(ids(steps)).toEqual(['form.outline', 'form.rules', 'form.preview'])
    expect(steps.find(step => step.id === 'form.outline')).toMatchObject({ target: { panel: 'outline' }, title: DEFAULT_FORM_DESIGNER_TRANSLATIONS.tour.outlineTitle, description: DEFAULT_FORM_DESIGNER_TRANSLATIONS.tour.outlineDescription })
    designer.readonly = true
    await designer.updateComplete
    expect(ids(tour.steps)).toEqual(['form.outline', 'form.preview'])
  })

  it('欢迎之后是菜单栏一步，设置一步落在「文件」菜单，预览一步的说明带上「视图」菜单；菜单栏常开，设置里写 toolbar.menubar 也照旧', async () => {
    const designer = await mount(element => element.autoTour = false)
    const tour = tourOf(designer)
    const T = DEFAULT_FORM_DESIGNER_TRANSLATIONS.tour
    const last = (): [string, unknown] => {
      const step = tour.plannedSteps().at(-1)!
      return [step.id, step.target]
    }
    const preview = (): string | undefined => tour.plannedSteps().find(step => step.id === 'form.preview')?.description
    expect(ids(tour.plannedSteps()).slice(0, 3)).toEqual(['shell.welcome', 'shell.menubar', 'shell.toolbar'])
    expect(last()).toEqual(['shell.settings', { menubar: 'file' }])
    expect([preview(), T.previewDescription]).toEqual([T.previewDescription, expect.stringContaining('View menu')])
    designer.settings = { 'toolbar.menubar': false }
    await settle(designer)
    expect([ids(tour.plannedSteps())[1], last(), preview()]).toEqual(['shell.menubar', ['shell.settings', { menubar: 'file' }], T.previewDescription])
  })

  it('第一次铺好画布后自动开始；收起时派发 tour-end，设置里记下 help.tourDone 并派发 settings-change', async () => {
    const designer = await show(await mount())
    const tour = tourOf(designer)
    expect(tour.running).toBe(true)
    const ended = events(designer, 'tour-end')
    const changed = events(designer, 'settings-change')
    tour.stop()
    expect(ended).toEqual([{ reason: 'close', step: 'shell.welcome' }])
    expect(designer.settings).toEqual({ 'help.tourDone': true })
    expect(changed.map(detail => [detail.key, detail.value])).toEqual([['help.tourDone', true]])
    designer.startTour()
    tour.stop()
    expect(changed).toHaveLength(1)
  })

  it('设计器没显示出来（画布没有宽度）时先不开始，显示出来再开始，只开一次', async () => {
    const designer = await mount()
    const tour = tourOf(designer)
    expect(tour.running).toBe(false)
    await show(designer)
    expect(tour.running).toBe(true)
    tour.stop()
    designer.requestUpdate()
    await settle(designer)
    expect(tour.running).toBe(false)
  })

  it('放在没有尺寸的容器里时不开始：画布只剩内边距撑出的宽度，不算显示出来', async () => {
    const designer = await mount()
    setCanvasWidth(designer, 32)
    designer.requestUpdate()
    await settle(designer)
    expect(tourOf(designer).running).toBe(false)
    await show(designer)
    expect(tourOf(designer).running).toBe(true)
    tourOf(designer).stop()
  })

  it('画布的尺寸变化告知设计器显示出来了：等这一轮通知派发完，下一帧开始，不用先操作', async () => {
    const resize = stubResizeObserver()
    const designer = await mount()
    place(designer)
    resize(designer.querySelector('[data-part="canvas"]')!)
    await settle(designer)
    expect(tourOf(designer).running).toBe(false)
    await nextFrame()
    await settle(designer)
    expect(tourOf(designer).running).toBe(true)
    tourOf(designer).stop()
  })

  it('设置里记着走完、autoTour 为 false 或在预览态时不自动开始；startTour() 与命令 start-tour 照样能开', async () => {
    expect(tourOf(await show(await mount(element => element.settings = { 'help.tourDone': true }))).running).toBe(false)
    expect(tourOf(await show(await mount(element => element.mode = 'preview'))).running).toBe(false)
    const designer = await show(await mount(element => element.autoTour = false))
    const tour = tourOf(designer)
    expect(tour.running).toBe(false)
    expect(designer.startTour()).toBe(true)
    expect(tour.running).toBe(true)
    tour.stop()
    const command = FORM_COMMANDS.find(item => item.id === 'start-tour')!
    command.run?.({ designer } as FormDesignerContext)
    expect(tour.running).toBe(true)
    tour.stop()
  })

  it('同一页别的设计器的引导开着时自动开始不抢；startTour()、命令 start-tour 与帮助页的「开始引导」先收起那一个再开始', async () => {
    const first = await show(await mount())
    expect(tourOf(first).running).toBe(true)
    const second = await show(await mount())
    expect(tourOf(second).running).toBe(false)
    expect(second.startTour()).toBe(true)
    expect([tourOf(first).running, tourOf(second).running]).toEqual([false, true])
    const command = FORM_COMMANDS.find(item => item.id === 'start-tour')!
    command.run?.({ designer: first } as FormDesignerContext)
    expect([tourOf(first).running, tourOf(second).running]).toEqual([true, false])
    second.querySelector('xh-designer-settings')!.dispatchEvent(new CustomEvent('settings-command', { detail: { command: 'start-tour' } }))
    expect([tourOf(first).running, tourOf(second).running]).toEqual([false, true])
    tourOf(second).stop()
  })
})
