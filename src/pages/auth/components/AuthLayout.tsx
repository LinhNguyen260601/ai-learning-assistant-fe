import type { ReactNode } from 'react'
import Robot from '@/components/Robot'

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
}

/** Robot on one side and a form on the other; stacked below 1024px */
const AuthLayout = ({ title, description, children }: AuthLayoutProps) => (
  <main className="flex min-h-dvh flex-col bg-white lg:flex-row">
    <div className="flex shrink-0 justify-center bg-primary-soft pt-6 lg:w-1/2 lg:items-end lg:pt-12">
      <Robot className="h-36 w-auto sm:h-48 lg:h-auto lg:w-4/5 lg:max-w-lg" />
    </div>
    <div className="flex flex-1 justify-center px-4 py-8 sm:py-12 lg:items-center">
      <div className="w-full max-w-100">
        <h1 className="text-page-title">{title}</h1>
        <p className="mt-2 mb-8 text-muted">{description}</p>
        {children}
      </div>
    </div>
  </main>
)

export default AuthLayout
