import { Button, Form, Input } from 'antd'
import { PASSWORD_FORM_RULES } from '@/pages/auth/login/core'
import { useChangePasswordFormController } from '@/pages/profile/controllers'
import { CONFIRM_PASSWORD_FORM_RULES } from '@/pages/profile/core'
import { hasFormErrors } from '@/utils'

const ChangePasswordForm = () => {
  const { form, isChangingPassword, onFinish } =
    useChangePasswordFormController()

  return (
    <section className="mt-10 border-t border-line pt-10">
      <h2 className="mb-5 text-section">Change password</h2>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="currentPassword"
          required
          label="Current password"
          rules={PASSWORD_FORM_RULES}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Form.Item
          name="newPassword"
          required
          label="New password"
          rules={PASSWORD_FORM_RULES}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          required
          label="Confirm new password"
          rules={CONFIRM_PASSWORD_FORM_RULES}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          disabled={hasFormErrors(form) || isChangingPassword}
          loading={isChangingPassword}
        >
          Change password
        </Button>
      </Form>
    </section>
  )
}

export default ChangePasswordForm
