export class HttpException extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message)
    this.name = 'HttpException'
  }
}

export class BadRequestException extends HttpException {
  constructor(message = 'Bad request') {
    super(400, message)
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = 'Unauthorized') {
    super(401, message)
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = 'Forbidden') {
    super(403, message)
  }
}

export class PayloadTooLargeException extends HttpException {
  constructor(message = 'Request payload too large') {
    super(413, message)
  }
}

export class UnsupportedMediaTypeException extends HttpException {
  constructor(message = 'Unsupported media type') {
    super(415, message)
  }
}