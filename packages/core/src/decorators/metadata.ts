type MetaStore = Map<string, unknown>

const classMeta = new WeakMap<object, MetaStore>()
const methodMeta = new WeakMap<object, Map<string | symbol, MetaStore>>()
const paramMeta = new WeakMap<object, Map<string | symbol, unknown[]>>()

function ensureStore(map: WeakMap<object, MetaStore>, target: object): MetaStore {
  let store = map.get(target)
  if (!store) {
    store = new Map()
    map.set(target, store)
  }
  return store
}

export function defineClassMetadata(key: string, value: unknown, target: object) {
  ensureStore(classMeta, target).set(key, value)
}

export function getClassMetadata<T>(key: string, target: object): T | undefined {
  return classMeta.get(target)?.get(key) as T | undefined
}

export function defineMethodMetadata(
  key: string,
  value: unknown,
  target: object,
  propertyKey: string | symbol
) {
  let byMethod = methodMeta.get(target)
  if (!byMethod) {
    byMethod = new Map()
    methodMeta.set(target, byMethod)
  }

  let store = byMethod.get(propertyKey)
  if (!store) {
    store = new Map()
    byMethod.set(propertyKey, store)
  }

  store.set(key, value)
}

export function getMethodMetadata<T>(
  key: string,
  target: object,
  propertyKey: string | symbol
): T | undefined {
  return methodMeta.get(target)?.get(propertyKey)?.get(key) as T | undefined
}

export function getOwnMethodKeys(target: object): Array<string | symbol> {
  const byMethod = methodMeta.get(target)
  return byMethod ? [...byMethod.keys()] : []
}

export function defineParamMetadata(
  target: object,
  propertyKey: string | symbol,
  index: number,
  value: unknown
) {
  let byMethod = paramMeta.get(target)
  if (!byMethod) {
    byMethod = new Map()
    paramMeta.set(target, byMethod)
  }

  let params = byMethod.get(propertyKey)
  if (!params) {
    params = []
    byMethod.set(propertyKey, params)
  }

  params[index] = value
}

export function getParamMetadata(
  target: object,
  propertyKey: string | symbol
): unknown[] {
  return paramMeta.get(target)?.get(propertyKey) ?? []
}

export const META = {
  CONTROLLER: 'forge:controller',
  ROUTES: 'forge:routes',
  GUARDS: 'forge:guards',
  MIDDLEWARES: 'forge:middlewares',
  INTERCEPTORS: 'forge:interceptors',
  PIPES: 'forge:pipes',
  PARAMS: 'forge:params'
} as const
