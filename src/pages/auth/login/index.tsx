import { Link } from '@tanstack/react-router'
import { Button, Form, Input } from 'antd'
import AuthLayout from '@/pages/auth/components/AuthLayout'
import {
  EMAIL_FORM_RULES,
  PASSWORD_FORM_RULES,
  useLoginController,
} from '@/pages/auth/login/core'
import { hasFormErrors } from '@/utils'

const Login = () => {
  const { form, onFinish, isPending } = useLoginController()

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to continue studying your documents."
    >
      <Form form={form} onFinish={onFinish} layout="vertical" size="large">
        <Form.Item name="email" required label="Email" rules={EMAIL_FORM_RULES}>
          <Input autoComplete="email" placeholder="name@example.com" />
        </Form.Item>

        <Form.Item
          name="password"
          required
          label="Password"
          rules={PASSWORD_FORM_RULES}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>

        <Form.Item shouldUpdate>
          {() => (
            <Button
              htmlType="submit"
              type="primary"
              className="w-full"
              disabled={hasFormErrors(form) || isPending}
              loading={isPending}
            >
              Sign in
            </Button>
          )}
        </Form.Item>
      </Form>

      <p>
        New here?{' '}
        <Link
          to="/register"
          className="font-semibold text-primary underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Login
