import { Link } from '@tanstack/react-router'
import { Button, Form, Input } from 'antd'
import AuthLayout from '@/pages/auth/components/AuthLayout'
import { EMAIL_FORM_RULES, PASSWORD_FORM_RULES } from '@/pages/auth/login/core'
import {
  USERNAME_FORM_RULES,
  useRegisterController,
} from '@/pages/auth/register/core'
import { hasFormErrors } from '@/utils'

const Register = () => {
  const { form, onFinish, isPending } = useRegisterController()

  return (
    <AuthLayout
      title="Create your account"
      description="Turn your PDFs into summaries, flashcards and quizzes."
    >
      <Form form={form} onFinish={onFinish} layout="vertical" size="large">
        <Form.Item
          name="username"
          required
          label="Username"
          rules={USERNAME_FORM_RULES}
        >
          <Input autoComplete="username" />
        </Form.Item>

        <Form.Item name="email" required label="Email" rules={EMAIL_FORM_RULES}>
          <Input autoComplete="email" placeholder="name@example.com" />
        </Form.Item>

        <Form.Item
          name="password"
          required
          label="Password"
          rules={PASSWORD_FORM_RULES}
        >
          <Input.Password autoComplete="new-password" />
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
              Create account
            </Button>
          )}
        </Form.Item>
      </Form>

      <p>
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-primary underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Register
