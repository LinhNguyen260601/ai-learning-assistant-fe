import { useMutation } from '@tanstack/react-query'
import { Form } from 'antd'
import { useCallback } from 'react'
import { useAuthStore } from '@/stores'
import { authService } from '@/services'

const useChangePasswordFormController = () => {
  const [form] = Form.useForm()

  const { mutate: changePasswordMutation, isPending: isChangingPassword } =
    useMutation({
      mutationFn: authService.changePassword,
      onSuccess: (tokens) => {
        // Other devices were signed out; keep this one signed in.
        useAuthStore.getState().setTokens(tokens)
        form.resetFields()
      },
    })

  const onFinish = useCallback(
    async (values: { currentPassword: string; newPassword: string }) => {
      changePasswordMutation({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
    },
    [changePasswordMutation],
  )

  return {
    form,
    isChangingPassword,
    onFinish,
  }
}

export default useChangePasswordFormController
