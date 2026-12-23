import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { Form, message } from 'antd'
import { useCallback, useEffect } from 'react'
import type { User } from '@/types'
import { useAuthStore } from '@/stores'
import { SESSION_EXPIRED_FLAG } from '@/constants/session'
import { showLoadError } from '@/pages/auth/core/auth-service'
import { useSleepingServer } from '@/pages/auth/core/useSleepingServer'

export const useLoginController = () => {
  const [form] = Form.useForm()
  const navigate = useNavigate()

  const { mutate: loginMutation, isPending } = useMutation({
    mutationFn: useAuthStore.getState().login,
    onSuccess: () => {
      const token = useAuthStore.getState().token
      if (token) navigate({ to: '/dashboard', replace: true })
    },
    onError: showLoadError,
  })

  useSleepingServer(isPending)

  useEffect(() => {
    if (!sessionStorage.getItem(SESSION_EXPIRED_FLAG)) return
    sessionStorage.removeItem(SESSION_EXPIRED_FLAG)
    message.warning('Your session has expired. Please log in again.')
  }, [])

  const onFinish = useCallback(
    async (values: Pick<User, 'email' | 'password'>) => {
      loginMutation(values)
    },
    [loginMutation],
  )

  return {
    form,
    onFinish,
    isPending,
  }
}
