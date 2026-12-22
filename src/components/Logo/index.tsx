import logoFull from '@/assets/logo-full.svg?inline'
import logoMark from '@/assets/logo-mark.svg?inline'

const LOGOS = {
  full: { src: logoFull, width: 730, height: 944 },
  mark: { src: logoMark, width: 728, height: 728 },
}

interface LogoProps {
  /** `full` includes the wordmark, `mark` is the robot only (small sizes) */
  variant?: keyof typeof LOGOS
  className?: string
}

const Logo = ({ variant = 'full', className }: LogoProps) => {
  return (
    <img
      {...LOGOS[variant]}
      alt="AI Learning Assistant"
      className={className}
    />
  )
}

export default Logo
