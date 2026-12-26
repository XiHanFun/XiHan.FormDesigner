import type { OptionItem, OptionRequest } from '../src'
import { describe, expect, it } from 'vitest'
import { createFormController, FormRuntimeError } from '../src'
import { container, documentOf, field, setup } from './helpers'

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((ok, fail) => {
    resolve = ok
    reject = fail
  })
  return { promise, resolve, reject }
}

function sample() {
  const { registry, ids } = setup()
  const level = field(registry, ids, 'select', 'level', { data: { options: [{ value: 'a', label: 'A' }] } })
  const city = field(registry, ids, 'select', 'city', { data: { optionSource: 'cities' } })
  const region = field(registry, ids, 'cascader', 'region', { data: { optionSource: 'regions' } })
  const product = field(registry, ids, 'select', 'product', { data: { optionSource: 'products' } })
  const lines = container(registry, ids, 'subtable', [product], { key: 'lines' })
  const name = field(registry, ids, 'text', 'name')
  return { document: documentOf([level, city, region, lines, name]), level, city, region, product }
}

/** 等同步返回的加载结果写进选项状态。 */
function settle(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve))
}

async function rejection(run: () => Promise<unknown>): Promise<string> {
  try {
    await run()
  }
  catch (error) {
    if (error instanceof FormRuntimeError)
      return error.code
    throw error
  }
  throw new Error('预期失败')
}

describe('选项', () => {
  it('静态选项直接可用；带来源的字段在加载前是 idle', () => {
    const { document, level, city } = sample()
    const controller = createFormController({ document })
    expect(controller.getOptions(level.id)).toEqual({ status: 'ready', items: [{ value: 'a', label: 'A' }] })
    expect(controller.getOptions(city.id)).toEqual({ status: 'idle', items: [] })
  })

  it('reloadOptions 加载全部带来源的字段实例，请求带上来源、路径与当前值', async () => {
    const { document, city, region } = sample()
    const requests: OptionRequest[] = []
    const loadOptions = (request: OptionRequest): readonly OptionItem[] => {
      requests.push(request)
      if (request.source === 'regions')
        return [{ value: 'zj', label: '浙江', children: [{ value: 'hz', label: '杭州' }] }]
      return [{ value: request.path.join('/'), label: request.source }]
    }
    const controller = createFormController({ document, loadOptions, values: { lines: [{ product: null }, { product: null }] } })
    const statuses: string[] = []
    controller.subscribe(() => statuses.push(controller.getOptions(city.id).status))
    await controller.reloadOptions()
    expect(requests.map(request => [request.source, request.path])).toEqual([
      ['cities', ['city']],
      ['regions', ['region']],
      ['products', ['lines', 0, 'product']],
      ['products', ['lines', 1, 'product']],
    ])
    expect(requests[0]!.values).toEqual(controller.getFormData())
    expect(controller.getOptions(city.id)).toEqual({ status: 'ready', items: [{ value: 'city', label: 'cities' }] })
    expect(controller.getOptions(region.id).items[0]!.children).toEqual([{ value: 'hz', label: '杭州' }])
    expect(controller.getOptions(['lines', 1, 'product'])).toEqual({ status: 'ready', items: [{ value: 'lines/1/product', label: 'products' }] })
    expect(statuses[0]).toBe('loading')
    expect(statuses.at(-1)).toBe('ready')
  })

  it('按目标只重载一个字段或一个实例', async () => {
    const { document, product } = sample()
    const sources: string[] = []
    const controller = createFormController({
      document,
      values: { lines: [{ product: null }, { product: null }] },
      loadOptions: (request) => {
        sources.push(request.path.join('/'))
        return []
      },
    })
    await controller.reloadOptions(product.id)
    expect(sources).toEqual(['lines/0/product', 'lines/1/product'])
    sources.length = 0
    await controller.reloadOptions(['lines', 1, 'product'])
    expect(sources).toEqual(['lines/1/product'])
  })

  it('晚到的旧结果被丢弃，只保留最后一次请求的结果', async () => {
    const { document, city } = sample()
    const first = deferred<readonly OptionItem[]>()
    const second = deferred<readonly OptionItem[]>()
    const queue = [first, second]
    const controller = createFormController({ document, loadOptions: () => queue.shift()!.promise })
    const a = controller.reloadOptions(city.id)
    const b = controller.reloadOptions(city.id)
    second.resolve([{ value: 'new', label: '新' }])
    await b
    first.resolve([{ value: 'old', label: '旧' }])
    await a
    expect(controller.getOptions(city.id).items).toEqual([{ value: 'new', label: '新' }])
  })

  it('searchOptions 的请求带上搜索串，之后对同一实例的重载也带着它；只有带来源的字段能搜', async () => {
    const { document, city, level } = sample()
    const requests: OptionRequest[] = []
    const controller = createFormController({
      document,
      loadOptions: (request) => {
        requests.push(request)
        return [{ value: request.query ?? 'all', label: request.query ?? '全部' }]
      },
    })
    await controller.reloadOptions(city.id)
    expect(requests[0]!.query).toBeUndefined()
    await controller.searchOptions(city.id, '上')
    expect(requests[1]!.query).toBe('上')
    expect(controller.getOptions(city.id).items).toEqual([{ value: '上', label: '上' }])
    await controller.reloadOptions(city.id)
    expect(requests[2]!.query).toBe('上')
    expect(await rejection(() => controller.searchOptions(level.id, '甲'))).toBe('XH_FORM_RT_NO_OPTION_SOURCE')
  })

  it('loadChildren 的请求带上 parent，返回校验过的子项，不写进字段的选项状态', async () => {
    const { document, region, level } = sample()
    const requests: OptionRequest[] = []
    const controller = createFormController({
      document,
      loadOptions: (request) => {
        requests.push(request)
        if (request.parent === 'bad')
          return [{ value: 1, label: 'x' }] as never
        return request.parent === undefined ? [{ value: 'zj', label: '浙江', hasChildren: true }] : [{ value: 'hz', label: '杭州' }]
      },
    })
    await controller.reloadOptions(region.id)
    expect(await controller.loadChildren(region.id, 'zj')).toEqual([{ value: 'hz', label: '杭州' }])
    expect(requests.map(request => request.parent)).toEqual([undefined, 'zj'])
    expect(controller.getOptions(region.id).items).toEqual([{ value: 'zj', label: '浙江', hasChildren: true }])
    expect(await rejection(() => controller.loadChildren(region.id, 'bad'))).toBe('XH_FORM_RT_INVALID_OPTIONS')
    expect(await rejection(() => controller.loadChildren(level.id, 'a'))).toBe('XH_FORM_RT_NO_OPTION_SOURCE')
  })

  it('加载失败或返回的选项不合法时状态为 error', async () => {
    const { document, city, region } = sample()
    const controller = createFormController({
      document,
      loadOptions: (request) => {
        if (request.source === 'cities')
          throw new Error('offline')
        return [{ value: 1, label: 'bad' }] as never
      },
    })
    await controller.reloadOptions()
    expect(controller.getOptions(city.id)).toEqual({ status: 'error', items: [] })
    expect(controller.getOptions(region.id)).toEqual({ status: 'error', items: [] })
  })

  it('没有加载函数、目标不是选项字段时报错', async () => {
    const { document, city } = sample()
    const controller = createFormController({ document })
    expect(await rejection(() => controller.reloadOptions())).toBe('XH_FORM_RT_NO_OPTION_LOADER')
    expect(await rejection(() => controller.reloadOptions(city.id))).toBe('XH_FORM_RT_NO_OPTION_LOADER')
    const nameId = document.children[4]!.id
    expect(() => controller.getOptions(nameId)).toThrow(FormRuntimeError)
    expect(await rejection(() => controller.reloadOptions(nameId))).toBe('XH_FORM_RT_NO_OPTIONS')
  })

  it('行的选项跟着行走，删掉的行连同选项一起丢弃', async () => {
    const { document } = sample()
    const controller = createFormController({
      document,
      values: { lines: [{ product: null }, { product: null }] },
      loadOptions: request => [{ value: String(request.path[1]), label: 'row' }],
    })
    await controller.reloadOptions()
    controller.removeRow(['lines'], 0)
    expect(controller.getOptions(['lines', 0, 'product']).items).toEqual([{ value: '1', label: 'row' }])
    controller.addRow(['lines'], { index: 0 })
    expect(controller.getOptions(['lines', 0, 'product'])).toEqual({ status: 'loading', items: [] })
    expect(controller.getOptions(['lines', 1, 'product']).items).toEqual([{ value: '1', label: 'row' }])
  })

  it('行操作只在行级选项确实挪动时发出 options 通知，新行的加载另发一次', async () => {
    const { document, product } = sample()
    const silent = createFormController({ document, values: { lines: [{ product: null }] } })
    const types: string[] = []
    silent.subscribe(event => types.push(event.type))
    silent.addRow(['lines'])
    expect(types).toEqual(['values', 'states'])
    const controller = createFormController({ document, values: { lines: [{ product: null }] }, loadOptions: () => [] })
    await controller.reloadOptions()
    const keys: (readonly string[])[] = []
    controller.subscribe((event) => {
      if (event.type === 'options')
        keys.push(event.keys)
    })
    controller.addRow(['lines'])
    expect(keys).toEqual([[`${product.id}#1`]])
    await settle()
    keys.length = 0
    controller.addRow(['lines'], { index: 0 })
    expect(keys).toEqual([[`${product.id}#0`, `${product.id}#1`, `${product.id}#2`], [`${product.id}#0`]])
  })

  it('销毁后晚到的结果被丢弃', async () => {
    const { document, city } = sample()
    const pending = deferred<readonly OptionItem[]>()
    const controller = createFormController({ document, loadOptions: () => pending.promise })
    const run = controller.reloadOptions(city.id)
    controller.dispose()
    pending.resolve([{ value: 'x', label: 'x' }])
    await run
    expect(() => controller.getOptions(city.id)).toThrow(FormRuntimeError)
  })
})

describe('新出现的字段实例自动加载选项', () => {
  function rows(values: Record<string, never[] | { product: string | null }[]>) {
    const { document, city } = sample()
    const paths: string[] = []
    const controller = createFormController({
      document,
      values,
      loadOptions: (request) => {
        paths.push(request.path.join('/'))
        return [{ value: `v${paths.length}`, label: '项' }]
      },
    })
    const items = (index: number) => controller.getOptions(['lines', index, 'product'])
    return { controller, city, paths, items }
  }

  it('加行只加载新行，已有的行不重复加载', async () => {
    const { controller, paths, items } = rows({ lines: [{ product: null }] })
    await controller.reloadOptions()
    const first = items(0)
    paths.length = 0
    controller.addRow(['lines'])
    expect(items(1)).toEqual({ status: 'loading', items: [] })
    await settle()
    expect(paths).toEqual(['lines/1/product'])
    expect(items(1).status).toBe('ready')
    expect(items(0)).toBe(first)
    controller.addRow(['lines'], { index: 0 })
    await settle()
    expect(paths).toEqual(['lines/1/product', 'lines/0/product'])
    expect(items(1)).toBe(first)
  })

  it('整份赋值与重置只加载多出来的行；行数变少时多余的状态丢弃，再多出来时重新加载', async () => {
    const { controller, paths, items } = rows({ lines: [{ product: null }] })
    await controller.reloadOptions()
    const first = items(0)
    paths.length = 0
    controller.setFormData({ lines: [{ product: 'a' }, { product: 'b' }, { product: null }] })
    await settle()
    expect(paths).toEqual(['lines/1/product', 'lines/2/product'])
    expect(items(0)).toBe(first)
    controller.reset()
    paths.length = 0
    controller.setValue(['lines'], [{ product: null }, { product: null }])
    expect(items(1)).toEqual({ status: 'loading', items: [] })
    await settle()
    expect(paths).toEqual(['lines/1/product'])
  })

  it('删行后再加行，新行重新加载，留下的行照旧', async () => {
    const { controller, paths, items } = rows({ lines: [{ product: null }, { product: null }] })
    await controller.reloadOptions()
    const second = items(1)
    paths.length = 0
    controller.removeRow(['lines'], 0)
    await settle()
    expect(paths).toEqual([])
    expect(items(0)).toBe(second)
    controller.addRow(['lines'])
    expect(items(1)).toEqual({ status: 'loading', items: [] })
    await settle()
    expect(paths).toEqual(['lines/1/product'])
    expect(items(0)).toBe(second)
  })

  it('加载途中挪行、删行：结果落到这一行现在的位置，被删的行丢弃', async () => {
    const { document } = sample()
    const pending = new Map<string, ReturnType<typeof deferred<readonly OptionItem[]>>>()
    const controller = createFormController({
      document,
      values: { lines: [] },
      loadOptions: (request) => {
        const result = deferred<readonly OptionItem[]>()
        pending.set(request.path.join('/'), result)
        return result.promise
      },
    })
    for (let index = 0; index < 3; index += 1)
      controller.addRow(['lines'])
    await settle()
    controller.moveRow(['lines'], 2, 0)
    controller.removeRow(['lines'], 1)
    for (const [path, result] of pending)
      result.resolve([{ value: path, label: path }])
    await settle()
    expect([0, 1].map(index => controller.getOptions(['lines', index, 'product']))).toEqual([
      { status: 'ready', items: [{ value: 'lines/2/product', label: 'lines/2/product' }] },
      { status: 'ready', items: [{ value: 'lines/1/product', label: 'lines/1/product' }] },
    ])
  })

  it('一起出现的内层行各自加载', async () => {
    const { registry, ids } = setup()
    const product = field(registry, ids, 'select', 'product', { data: { optionSource: 'products' } })
    const inner = container(registry, ids, 'subtable', [product], { key: 'inner' })
    const outer = container(registry, ids, 'subform', [inner], { key: 'outer' })
    const paths: string[] = []
    const controller = createFormController({
      document: documentOf([outer]),
      loadOptions: (request) => {
        paths.push(request.path.join('/'))
        return []
      },
    })
    controller.addRow(['outer'], { values: { inner: [{ product: null }, { product: null }] } })
    await settle()
    expect(paths).toEqual(['outer/0/inner/0/product', 'outer/0/inner/1/product'])
  })

  it('建好时就在的字段由宿主调 reloadOptions 加载，改别的值不会带出它们；没有加载函数时新行停在 idle', async () => {
    const { controller, city, paths } = rows({ lines: [{ product: null }] })
    controller.setValue(['name'], 'x')
    await settle()
    expect(paths).toEqual([])
    expect(controller.getOptions(city.id).status).toBe('idle')
    const { document } = sample()
    const silent = createFormController({ document })
    silent.addRow(['lines'])
    expect(silent.getOptions(['lines', 0, 'product'])).toEqual({ status: 'idle', items: [] })
  })

  it('订阅者在通知里已经要求加载新行时不再加载第二次', async () => {
    const { controller, paths } = rows({ lines: [] })
    controller.subscribe((event) => {
      if (event.type === 'values')
        void controller.reloadOptions(['lines', 0, 'product'])
    })
    controller.addRow(['lines'])
    await settle()
    expect(paths).toEqual(['lines/0/product'])
  })
})

describe('选项依赖', () => {
  function cascade() {
    const { registry, ids } = setup()
    const province = field(registry, ids, 'select', 'province', { data: { options: [{ value: 'zj', label: '浙江' }, { value: 'js', label: '江苏' }] } })
    const city = field(registry, ids, 'select', 'city', { data: { optionSource: 'cities', optionDependencies: ['province'] } })
    const district = field(registry, ids, 'select', 'district', { data: { optionSource: 'districts', optionDependencies: ['city'] } })
    const rowCity = field(registry, ids, 'select', 'rowCity', { data: { optionSource: 'cities', optionDependencies: ['province'] } })
    const rowProvince = field(registry, ids, 'select', 'province', { data: { options: [{ value: 'zj', label: '浙江' }] } })
    const lines = container(registry, ids, 'subtable', [rowProvince, rowCity], { key: 'lines' })
    return { document: documentOf([province, city, district, lines]), city, district, rowCity }
  }

  it('改了依赖的值：依赖它的字段逐级回到空值，并自动重新加载选项', async () => {
    const { document, city, district } = cascade()
    const requests: OptionRequest[] = []
    const controller = createFormController({
      document,
      values: { province: 'zj', city: 'hz', district: 'xh' },
      loadOptions: (request) => {
        requests.push(request)
        return []
      },
    })
    controller.setValue(['province'], 'js')
    expect(controller.getFormData()).toMatchObject({ province: 'js', city: null, district: null })
    expect(controller.getOptions(city.id).status).toBe('loading')
    await Promise.resolve()
    await Promise.resolve()
    expect(requests.map(request => [request.source, request.path, request.values.province])).toEqual([
      ['cities', ['city'], 'js'],
      ['districts', ['district'], 'js'],
    ])
    expect(controller.getOptions(district.id).status).toBe('ready')
  })

  it('列表行里的依赖先在行内找：改行里的键只牵动本行，外层的同名键不受影响', async () => {
    const { document, rowCity } = cascade()
    const requests: OptionRequest[] = []
    const controller = createFormController({
      document,
      values: { province: 'zj', lines: [{ province: 'zj', rowCity: 'hz' }, { province: 'zj', rowCity: 'nb' }] },
      loadOptions: (request) => {
        requests.push(request)
        return []
      },
    })
    controller.setValue(['lines', 1, 'province'], 'zj')
    controller.setValue(['province'], 'js')
    expect(controller.getValue(['lines'])).toEqual([{ province: 'zj', rowCity: 'hz' }, { province: 'zj', rowCity: 'nb' }])
    controller.setValue(['lines', 1, 'province'], null)
    expect(controller.getValue(['lines'])).toEqual([{ province: 'zj', rowCity: 'hz' }, { province: null, rowCity: null }])
    await Promise.resolve()
    await Promise.resolve()
    expect(requests.filter(request => request.nodeId === rowCity.id).map(request => request.path)).toEqual([['lines', 1, 'rowCity']])
  })

  it('加行、挪行时依赖值没变的行不重新加载', async () => {
    const { document } = cascade()
    const paths: string[] = []
    const controller = createFormController({
      document,
      values: { lines: [{ province: 'zj', rowCity: 'hz' }, { province: null, rowCity: null }] },
      loadOptions: (request) => {
        paths.push(request.path.join('/'))
        return []
      },
    })
    await controller.reloadOptions()
    paths.length = 0
    controller.addRow(['lines'], { index: 0 })
    controller.moveRow(['lines'], 0, 2)
    controller.removeRow(['lines'], 0)
    await settle()
    expect(paths).toEqual(['lines/0/rowCity'])
  })

  it('整份替换与重置只重新加载，不清空依赖它的字段；没有加载函数时什么也不做', async () => {
    const { document } = cascade()
    const requests: OptionRequest[] = []
    const controller = createFormController({
      document,
      values: { province: 'zj', city: 'hz' },
      loadOptions: (request) => {
        requests.push(request)
        return []
      },
    })
    controller.setFormData({ province: 'js', city: 'nj' })
    expect(controller.getFormData()).toMatchObject({ province: 'js', city: 'nj' })
    await Promise.resolve()
    expect(requests.map(request => request.source)).toEqual(['cities', 'districts'])
    const silent = createFormController({ document, values: { province: 'zj', city: 'hz' } })
    silent.setValue(['province'], 'js')
    expect(silent.getFormData()).toMatchObject({ province: 'js', city: null })
  })
})
