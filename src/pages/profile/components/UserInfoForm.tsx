import { Avatar, Button, Form, Input, Upload } from 'antd'
import { Upload as UploadIcon } from 'lucide-react'
import { EMAIL_FORM_RULES } from '@/pages/auth/login/core'
import { USERNAME_FORM_RULES } from '@/pages/auth/register/core'
import { UserInfoFormSkeleton } from '@/pages/profile/components/ProfileSkeleton'
import { useUserInfoFormController } from '@/pages/profile/controllers'
import { hasFormErrors } from '@/utils'

const UserInfoForm = () => {
  const {
    form,
    user,
    isLoading,
    isUpdatingMe,
    avatarPreview,
    onFinish,
    normalizeFile,
    handleAvatarChange,
    handleBeforeUpload,
  } = useUserInfoFormController()

  if (isLoading) return <UserInfoFormSkeleton />

  return (
    <section className="mt-6">
      <h2 className="mb-5 text-section">Your details</h2>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={user}
      >
        <Form.Item
          label="Photo"
          name="profileImageFile"
          valuePropName="fileList"
          getValueFromEvent={normalizeFile}
        >
          <Upload
            accept="image/*"
            maxCount={1}
            beforeUpload={handleBeforeUpload}
            showUploadList={false}
            onChange={handleAvatarChange}
          >
            <div className="flex items-center gap-4">
              <Avatar
                size={64}
                src={avatarPreview || user?.profileImage}
                alt=""
                className="shrink-0 bg-primary-soft text-primary"
              >
                {user?.username[0]?.toUpperCase()}
              </Avatar>
              <Button icon={<UploadIcon size={16} />}>Upload new photo</Button>
            </div>
          </Upload>
        </Form.Item>

        <Form.Item
          label="Username"
          name="username"
          required
          rules={USERNAME_FORM_RULES}
        >
          <Input autoComplete="username" />
        </Form.Item>
        <Form.Item label="Email" name="email" required rules={EMAIL_FORM_RULES}>
          <Input autoComplete="email" />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          disabled={hasFormErrors(form) || isUpdatingMe}
          loading={isUpdatingMe}
        >
          Save changes
        </Button>
      </Form>
    </section>
  )
}

export default UserInfoForm
