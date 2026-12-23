import type { ReactNode } from 'react'
import Robot from '@/components/Robot'

/** The dashboard's large panel with the robot */
const StudyPanel = ({ children }: { children: ReactNode }) => (
  <section className="flex flex-col overflow-hidden rounded-panel bg-primary-soft sm:flex-row sm:justify-between">
    <div className="min-w-0 p-6 sm:p-8">{children}</div>
    <Robot className="h-40 w-auto shrink-0 self-center sm:mt-8 sm:mr-8 sm:h-56 sm:self-end" />
  </section>
)

export default StudyPanel
