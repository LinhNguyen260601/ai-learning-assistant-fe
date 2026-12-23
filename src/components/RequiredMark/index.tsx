import type { FormProps } from 'antd'

const RequiredMark: FormProps['requiredMark'] = (label, { required }) => {
  if (!required) return label

  return (
    <>
      {label}
      <span className="ml-1 text-danger font-semibold">*</span>
    </>
  )
}

export default RequiredMark
