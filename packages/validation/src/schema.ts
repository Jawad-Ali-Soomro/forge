export type ForgeSchemaType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'object'
  | 'array'

export interface ForgeFieldSchema {
  type: ForgeSchemaType
  required?: boolean
  min?: number
  max?: number
  email?: boolean
  pattern?: RegExp
  properties?: Record<string, ForgeFieldSchema>
  items?: ForgeFieldSchema
}

export type ForgeObjectSchema = Record<string, ForgeFieldSchema>

export interface ForgeValidationIssue {
  path: string
  message: string
}

export class ForgeValidationError extends Error {
  constructor(public readonly issues: ForgeValidationIssue[]) {
    super(issues.map(issue => `${issue.path}: ${issue.message}`).join('; '))
    this.name = 'ForgeValidationError'
  }
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function validateValue(
  value: unknown,
  schema: ForgeFieldSchema,
  path: string,
  issues: ForgeValidationIssue[]
): void {
  if (value === undefined || value === null) {
    if (schema.required !== false) {
      issues.push({ path, message: 'is required' })
    }
    return
  }

  switch (schema.type) {
    case 'string': {
      if (typeof value !== 'string') {
        issues.push({ path, message: 'must be a string' })
        return
      }
      if (schema.min !== undefined && value.length < schema.min) {
        issues.push({ path, message: `must be at least ${schema.min} characters` })
      }
      if (schema.max !== undefined && value.length > schema.max) {
        issues.push({ path, message: `must be at most ${schema.max} characters` })
      }
      if (schema.email && !isEmail(value)) {
        issues.push({ path, message: 'must be a valid email' })
      }
      if (schema.pattern && !schema.pattern.test(value)) {
        issues.push({ path, message: 'does not match required pattern' })
      }
      break
    }
    case 'number': {
      if (typeof value !== 'number' || Number.isNaN(value)) {
        issues.push({ path, message: 'must be a number' })
        return
      }
      if (schema.min !== undefined && value < schema.min) {
        issues.push({ path, message: `must be >= ${schema.min}` })
      }
      if (schema.max !== undefined && value > schema.max) {
        issues.push({ path, message: `must be <= ${schema.max}` })
      }
      break
    }
    case 'boolean': {
      if (typeof value !== 'boolean') {
        issues.push({ path, message: 'must be a boolean' })
      }
      break
    }
    case 'object': {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        issues.push({ path, message: 'must be an object' })
        return
      }
      if (schema.properties) {
        for (const [key, field] of Object.entries(schema.properties)) {
          validateValue(
            (value as Record<string, unknown>)[key],
            field,
            path ? `${path}.${key}` : key,
            issues
          )
        }
      }
      break
    }
    case 'array': {
      if (!Array.isArray(value)) {
        issues.push({ path, message: 'must be an array' })
        return
      }
      if (schema.min !== undefined && value.length < schema.min) {
        issues.push({ path, message: `must have at least ${schema.min} items` })
      }
      if (schema.max !== undefined && value.length > schema.max) {
        issues.push({ path, message: `must have at most ${schema.max} items` })
      }
      if (schema.items) {
        value.forEach((item, index) => {
          validateValue(item, schema.items!, `${path}[${index}]`, issues)
        })
      }
      break
    }
  }
}

export class ForgeValidate {
  static object(schema: ForgeObjectSchema) {
    return {
      parse(data: unknown): Record<string, unknown> {
        const issues: ForgeValidationIssue[] = []

        if (typeof data !== 'object' || data === null || Array.isArray(data)) {
          throw new ForgeValidationError([
            { path: '', message: 'must be an object' }
          ])
        }

        for (const [key, field] of Object.entries(schema)) {
          validateValue(
            (data as Record<string, unknown>)[key],
            field,
            key,
            issues
          )
        }

        if (issues.length > 0) {
          throw new ForgeValidationError(issues)
        }

        return data as Record<string, unknown>
      },

      safeParse(data: unknown) {
        try {
          return { success: true as const, data: this.parse(data) }
        } catch (error) {
          if (error instanceof ForgeValidationError) {
            return { success: false as const, error }
          }
          throw error
        }
      }
    }
  }

  static string(options: Omit<ForgeFieldSchema, 'type'> = {}): ForgeFieldSchema {
    return { type: 'string', required: true, ...options }
  }

  static number(options: Omit<ForgeFieldSchema, 'type'> = {}): ForgeFieldSchema {
    return { type: 'number', required: true, ...options }
  }

  static boolean(options: Omit<ForgeFieldSchema, 'type'> = {}): ForgeFieldSchema {
    return { type: 'boolean', required: true, ...options }
  }

  static optional(field: ForgeFieldSchema): ForgeFieldSchema {
    return { ...field, required: false }
  }
}
