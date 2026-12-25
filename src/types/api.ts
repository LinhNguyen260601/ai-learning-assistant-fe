import type { AxiosRequestConfig } from 'axios'

export type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface API<T> {
  url: string
  data?: T | Array<T>
  method: RequestMethod
  config?: AxiosRequestConfig<any> | undefined
  isShowError?: boolean
}

/** One line of an answer that is sent while it is being written */
export type StreamEvent<T> =
  | { type: 'text'; text: string }
  | { type: 'done'; data: T }
  | { type: 'error'; message: string }

export interface ApiReponse<T> {
  data: T
  success: boolean
  message: string
}
