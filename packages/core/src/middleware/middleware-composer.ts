import type { Middleware, NextFunction } from './middleware.js'
import type { MiddlewareContext } from './middleware-context.js'

export function compose(
  middlewares: Middleware[],
  context: MiddlewareContext,
  terminal: NextFunction
): Promise<void> {
  let lastIndex = -1

  const dispatch = async (index: number): Promise<void> => {
    if (index <= lastIndex) {
      throw new Error('next() called multiple times')
    }

    lastIndex = index

    const middleware = middlewares[index]

    if (!middleware) {
      await terminal()
      return
    }

    await middleware(
      context,
      () => dispatch(index + 1)
    )
  }

  return dispatch(0)
}