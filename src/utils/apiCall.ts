import { message } from 'antd'
import { AxiosError } from 'axios'
import isArray from 'lodash/isArray'
import isString from 'lodash/isString'
import type { AxiosResponse } from 'axios'
import type { API } from '@/types'
import axiosInstance, {
  SESSION_EXPIRED,
} from '@/integrations/axios/axios-instance'

/** An answer that failed after it had started. Its message is for the user. */
export class StreamError extends Error {}

/**
 * Extracts a  error message from an AxiosError.
 *
 * @param error - The error object, typically an instance of AxiosError.
 * @returns A string message if available; otherwise, a generic error message.
 */
const getErrorMessage = (error: unknown) => {
  if (error instanceof AxiosError) {
    const responseError = error.response?.data?.message

    if (isArray(responseError)) return responseError[0]
    if (isString(responseError)) return responseError

    if (error.code === AxiosError.ECONNABORTED)
      return 'The server took too long to answer. Please try again.'

    return error.message
  }
  if (error instanceof StreamError) return error.message
}

export const showApiError = (error: unknown) => {
  // An ended session already shows its own message.
  if (error instanceof AxiosError && SESSION_EXPIRED in error) return
  message.open({
    type: 'error',
    content: getErrorMessage(error),
    duration: 4,
  })
}

/** True when the API says that what was asked for does not exist */
export const isNotFoundError = (error: unknown) =>
  error instanceof AxiosError && error.response?.status === 404

/**
 * Makes an API call using Axios with various HTTP methods.
 *
 * @template TRequest - The type of the request data (default is any).
 * @template TResponse - The type of the response data (default is any).
 * @param params - The parameters for the API call.
 * @param params.url - The endpoint URL.
 * @param params.data - The data to be sent with the request (for POST, PUT, PATCH).
 * @param params.method - The HTTP method to use (GET, POST, PUT, PATCH, DELETE).
 * @param params.config - Additional Axios request configuration.
 * @param params.isLoading - Flag to show/hide loading indicator.
 * @param params.isShowError - Flag to show/hide error messages.
 * @returns A promise that resolves to the response data or null if an error occurs.
 */
export const apiCall = async <TRequest = any, TResponse = any>({
  url,
  data,
  method,
  config,
  isShowError = true,
}: API<TRequest>): Promise<TResponse | null> => {
  const request = {
    GET: () => axiosInstance.get<TResponse>(url, config),
    POST: () =>
      axiosInstance.post<TRequest, AxiosResponse<TResponse>>(url, data, config),
    PUT: () =>
      axiosInstance.put<TRequest, AxiosResponse<TResponse>>(url, data, config),
    PATCH: () =>
      axiosInstance.patch<TRequest, AxiosResponse<TResponse>>(
        url,
        data,
        config,
      ),
    DELETE: () => axiosInstance.delete<TResponse>(url, { ...config, data }),
  }[method]

  try {
    const response = await request()
    return response.data
  } catch (error) {
    if (isShowError) showApiError(error)
    throw error
  }
}
