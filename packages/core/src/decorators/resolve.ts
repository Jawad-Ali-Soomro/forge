import type { HttpRequest } from '../http/http-request.js'
import type { HttpResponse } from '../http/http-response.js'
import type { MiddlewareContext } from '../middleware/middleware-context.js'
import type { ParamDefinition } from './params.js'
import type { PipeType, PipeTransform } from '../pipes/pipe.js'
import { getParamMetadata } from './metadata.js'

function instantiatePipe(pipe: PipeType): PipeTransform {
  if (typeof pipe === 'function') {
    return new (pipe as new () => PipeTransform)()
  }
  return pipe
}

async function applyPipes(
  value: unknown,
  pipes: PipeType[] = []
): Promise<unknown> {
  let current = value
  for (const pipe of pipes) {
    current = await instantiatePipe(pipe).transform(current)
  }
  return current
}

export async function resolveHandlerArgs(
  target: object,
  propertyKey: string | symbol,
  req: HttpRequest,
  res: HttpResponse,
  context: MiddlewareContext,
  methodPipes: PipeType[] = []
): Promise<unknown[]> {
  const params = getParamMetadata(target, propertyKey) as Array<
    ParamDefinition | undefined
  >

  if (params.length === 0) {
    return [req, res]
  }

  const args: unknown[] = []

  for (let i = 0; i < params.length; i++) {
    const def = params[i]
    if (!def) {
      args[i] = undefined
      continue
    }

    let value: unknown

    switch (def.type) {
      case 'req':
        value = req
        break
      case 'res':
        value = res
        break
      case 'context':
        value = context
        break
      case 'body':
        value = def.key
          ? (req.body as Record<string, unknown> | undefined)?.[def.key]
          : req.body
        break
      case 'query':
        value = def.key ? req.query[def.key] : req.query
        break
      case 'param':
        value = def.key ? req.params[def.key] : req.params
        break
      case 'headers':
        value = def.key
          ? req.headers[def.key.toLowerCase()]
          : req.headers
        break
      case 'user': {
        const user = context.get<Record<string, unknown>>('user')
        value = def.key && user ? user[def.key] : user
        break
      }
      default:
        value = undefined
    }

    const pipes = [...methodPipes, ...(def.pipes ?? [])]
    args[i] = await applyPipes(value, pipes)
  }

  return args
}
