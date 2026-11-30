import { Forge, type Middleware } from '@forge/core'
import {
  AppController,
  AuthController,
  ProfileController,
  UsersController
} from './users.controller.js'

const app = new Forge({
  maxBodySize: 1024 * 1024
})

const logger: Middleware = async (context, next) => {
  const start = Date.now()
  console.log(`${context.req.method} ${context.req.url} - Started`)
  await next()
  console.log(
    `${context.req.method} ${context.req.url} - ${Date.now() - start}ms`
  )
}

app.use(logger)

app.controller(
  AppController,
  AuthController,
  ProfileController,
  UsersController
)

await app.listen(3000)

console.log('Forge running at http://localhost:3000')
console.log('Try: POST /auth/register → POST /auth/login → GET /profile')
