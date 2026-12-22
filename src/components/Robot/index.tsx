import robot from '@/assets/robot.svg'

/** The logo's robot without its circle, for large decorative use. Its drawing ends at the image's bottom edge */
const Robot = ({ className }: { className?: string }) => (
  <img src={robot} width={728} height={639} alt="" className={className} />
)

export default Robot
