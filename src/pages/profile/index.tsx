import { ChangePasswordForm, UserInfoForm } from '@/pages/profile/components'

const Profile = () => (
  <main className="mx-auto max-w-160 p-4 sm:p-8">
    <h1 className="text-page-title">Profile</h1>
    <UserInfoForm />
    <ChangePasswordForm />
  </main>
)

export default Profile
