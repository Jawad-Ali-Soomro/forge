export interface PipeTransform<T = unknown, R = unknown> {
  transform(value: T): R | Promise<R>
}

export type PipeType =
  | PipeTransform
  | (new (...args: never[]) => PipeTransform)

export class ParseIntPipe implements PipeTransform<unknown, number> {
  transform(value: unknown): number {
    const n = typeof value === 'number' ? value : Number(value)
    if (!Number.isFinite(n)) {
      throw new Error('Validation failed (numeric string is expected)')
    }
    return n
  }
}

export class ParseBoolPipe implements PipeTransform<unknown, boolean> {
  transform(value: unknown): boolean {
    if (typeof value === 'boolean') return value
    if (value === 'true' || value === '1') return true
    if (value === 'false' || value === '0') return false
    throw new Error('Validation failed (boolean string is expected)')
  }
}

export class DefaultValuePipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly defaultValue: T) {}

  transform(value: unknown): T {
    return (value === undefined || value === null
      ? this.defaultValue
      : value) as T
  }
}
