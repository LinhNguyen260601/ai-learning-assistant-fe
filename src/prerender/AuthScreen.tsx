import SkeletonBlock from '@/components/SkeletonBlock'
import AuthLayout from '@/pages/auth/components/AuthLayout'

interface AuthScreenProps {
  title: string
  description: string
  labels: Array<string>
}

/** Sign in or register before the form can be used. Sizes match antd's large vertical form */
const AuthScreen = ({ title, description, labels }: AuthScreenProps) => (
  <AuthLayout title={title} description={description}>
    <div aria-busy="true">
      {labels.map((label) => (
        <div key={label} className="mb-6">
          <p className="mb-2 flex h-12 items-center">
            {label}
            <span className="ml-1 font-semibold text-danger">*</span>
          </p>
          <div className="h-12 rounded-control border border-line bg-white" />
        </div>
      ))}
      <SkeletonBlock className="mb-6 h-12" />
    </div>
    <SkeletonBlock className="h-6 w-56" />
  </AuthLayout>
)

export default AuthScreen
