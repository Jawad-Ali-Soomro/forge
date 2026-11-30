export type HttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'PATCH'
  | 'DELETE'
  | 'HEAD'
  | 'OPTIONS'

export type RouteHandler = (req: any, res: any) => unknown | Promise<unknown>

interface TrieNode {
  staticChildren: Map<string, TrieNode>
  paramChild?: { name: string; node: TrieNode }
  handler?: RouteHandler
}

function createNode(): TrieNode {
  return { staticChildren: new Map() }
}

export class Router {
  private readonly trees = new Map<HttpMethod, TrieNode>()

  private getTree(method: HttpMethod): TrieNode {
    let root = this.trees.get(method)
    if (!root) {
      root = createNode()
      this.trees.set(method, root)
    }
    return root
  }

  register(method: HttpMethod, path: string, handler: RouteHandler) {
    if (!path.startsWith('/')) {
      throw new Error('Route path must start with /')
    }

    const segments = path.split('/').filter(Boolean)
    let node = this.getTree(method)

    for (const segment of segments) {
      if (segment.startsWith(':')) {
        const name = segment.slice(1)
        if (!name) {
          throw new Error(`Invalid param segment in path: ${path}`)
        }

        if (!node.paramChild) {
          node.paramChild = { name, node: createNode() }
        } else if (node.paramChild.name !== name) {
          throw new Error(
            `Conflicting param names at same position: :${node.paramChild.name} vs :${name}`
          )
        }

        node = node.paramChild.node
      } else {
        let child = node.staticChildren.get(segment)
        if (!child) {
          child = createNode()
          node.staticChildren.set(segment, child)
        }
        node = child
      }
    }

    if (node.handler) {
      throw new Error(`Duplicate route: ${method} ${path}`)
    }

    node.handler = handler
  }

  get(path: string, handler: RouteHandler) {
    this.register('GET', path, handler)
  }

  post(path: string, handler: RouteHandler) {
    this.register('POST', path, handler)
  }

  put(path: string, handler: RouteHandler) {
    this.register('PUT', path, handler)
  }

  patch(path: string, handler: RouteHandler) {
    this.register('PATCH', path, handler)
  }

  delete(path: string, handler: RouteHandler) {
    this.register('DELETE', path, handler)
  }

  head(path: string, handler: RouteHandler) {
    this.register('HEAD', path, handler)
  }

  options(path: string, handler: RouteHandler) {
    this.register('OPTIONS', path, handler)
  }

  match(method: string, pathname: string) {
    const root = this.trees.get(method as HttpMethod)
    if (!root) return null

    const segments = pathname.split('/').filter(Boolean)
    const params: Record<string, string> = {}

    let node: TrieNode = root

    for (const segment of segments) {
      const staticChild = node.staticChildren.get(segment)
      if (staticChild) {
        node = staticChild
        continue
      }

      if (node.paramChild) {
        try {
          params[node.paramChild.name] = decodeURIComponent(segment)
        } catch {
          throw new Error('Invalid URL parameter encoding')
        }
        node = node.paramChild.node
        continue
      }

      return null
    }

    if (!node.handler) return null

    return {
      handler: node.handler,
      params
    }
  }
}
