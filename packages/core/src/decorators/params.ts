import { defineParamMetadata } from './metadata.js'
import type { PipeType } from '../pipes/pipe.js'

export type ParamType =
  | 'req'
  | 'res'
  | 'context'
  | 'body'
  | 'query'
  | 'param'
  | 'headers'
  | 'user'

export interface ParamDefinition {
  type: ParamType
  key?: string
  pipes?: PipeType[]
}

function createParamDecorator(type: ParamType) {
  return (key?: string, ...pipes: PipeType[]) => {
    return (
      target: object,
      propertyKey: string | symbol | undefined,
      parameterIndex: number
    ) => {
      if (propertyKey === undefined) return
      defineParamMetadata(target, propertyKey, parameterIndex, {
        type,
        key,
        pipes
      } satisfies ParamDefinition)
    }
  }
}

export const Req = () => createParamDecorator('req')()
export const Res = () => createParamDecorator('res')()
export const Ctx = () => createParamDecorator('context')()
export const Body = (key?: string, ...pipes: PipeType[]) =>
  createParamDecorator('body')(key, ...pipes)
export const Query = (key?: string, ...pipes: PipeType[]) =>
  createParamDecorator('query')(key, ...pipes)
export const Param = (key?: string, ...pipes: PipeType[]) =>
  createParamDecorator('param')(key, ...pipes)
export const Headers = (key?: string, ...pipes: PipeType[]) =>
  createParamDecorator('headers')(key, ...pipes)
export const User = (key?: string, ...pipes: PipeType[]) =>
  createParamDecorator('user')(key, ...pipes)
