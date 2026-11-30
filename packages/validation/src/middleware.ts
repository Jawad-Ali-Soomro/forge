import type { Middleware } from '@jawad-dakhan-soomro/forge-core'
import { BadRequestException } from '@jawad-dakhan-soomro/forge-core'
import {
  ForgeValidate,
  ForgeValidationError,
  type ForgeObjectSchema
} from './schema.js'

export type ValidateTarget = 'body' | 'query' | 'params'

export interface ValidateOptions {
  target?: ValidateTarget
}

export function createForgeValidate(
  schema: ForgeObjectSchema,
  options: ValidateOptions = {}
): Middleware {
  const target = options.target ?? 'body'
  const parser = ForgeValidate.object(schema)

  return async (context, next) => {
    const source =
      target === 'body'
        ? context.req.body
        : target === 'query'
          ? context.req.query
          : context.req.params

    try {
      const parsed = parser.parse(source)
      if (target === 'body') {
        context.req.setBody(parsed)
      } else if (target === 'query') {
        context.req.setQuery(parsed as Record<string, string | string[]>)
      } else {
        context.req.setParams(parsed as Record<string, string>)
      }
    } catch (error) {
      if (error instanceof ForgeValidationError) {
        throw new BadRequestException(error.message)
      }
      throw error
    }

    await next()
  }
}
