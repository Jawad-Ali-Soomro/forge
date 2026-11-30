import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  User,
  UseGuards,
  BadRequestException,
  UnauthorizedException,
  ParseIntPipe
} from '@forge/core'
import {
  ForgeEncrypt,
  ForgeTokenize,
  createForgeAuthGuard
} from '@forge/auth'
import { ForgeValidate, ForgeValidationError } from '@forge/validation'
import { DEMO_AUTH_SECRET } from './auth.js'

interface DemoUser {
  username: string
  passwordHash: string
}

const users = new Map<string, DemoUser>()

const authBodySchema = {
  username: ForgeValidate.string({ min: 3, max: 32 }),
  password: ForgeValidate.string({ min: 6, max: 128 })
}

function parseAuthBody(body: unknown) {
  try {
    return ForgeValidate.object(authBodySchema).parse(body)
  } catch (error) {
    if (error instanceof ForgeValidationError) {
      throw new BadRequestException(error.message)
    }
    throw error
  }
}

@Controller()
export class AppController {
  @Get()
  home() {
    return {
      message: 'Welcome to Forge!',
      version: '0.1.0',
      packages: [
        '@forge/core',
        '@forge/router',
        '@forge/auth',
        '@forge/validation',
        '@forge/cli'
      ]
    }
  }
}

@Controller('/auth')
export class AuthController {
  @Post('/register')
  async register(@Body() body: unknown) {
    const parsed = parseAuthBody(body)
    const username = String(parsed.username).trim()
    const password = String(parsed.password)

    if (users.has(username)) {
      throw new BadRequestException('User already exists')
    }

    const passwordHash = await ForgeEncrypt.hash(password)
    users.set(username, { username, passwordHash })

    return { message: 'Registered', username }
  }

  @Post('/login')
  async login(@Body() body: unknown) {
    const parsed = parseAuthBody(body)
    const username = String(parsed.username).trim()
    const password = String(parsed.password)

    const user = users.get(username)
    if (!user || !(await ForgeEncrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const token = ForgeTokenize.sign(
      { sub: username, username },
      DEMO_AUTH_SECRET,
      { expiresIn: 60 * 60 }
    )

    return {
      accessToken: token,
      tokenType: 'Bearer',
      expiresIn: 3600
    }
  }
}

@Controller('/profile')
@UseGuards(createForgeAuthGuard(DEMO_AUTH_SECRET))
export class ProfileController {
  @Get()
  me(@User() user: { sub?: string; username?: string }) {
    return {
      message: 'Protected profile',
      user
    }
  }
}

@Controller('/users')
export class UsersController {
  @Get('/:id')
  byId(@Param('id', ParseIntPipe) id: number) {
    return { userId: id }
  }

  @Post()
  create(@Body() body: unknown) {
    try {
      const data = ForgeValidate.object({
        name: ForgeValidate.string({ min: 1 }),
        age: ForgeValidate.optional(ForgeValidate.number({ min: 0 }))
      }).parse(body)

      return {
        message: 'User received',
        data
      }
    } catch (error) {
      if (error instanceof ForgeValidationError) {
        throw new BadRequestException(error.message)
      }
      throw error
    }
  }
}
