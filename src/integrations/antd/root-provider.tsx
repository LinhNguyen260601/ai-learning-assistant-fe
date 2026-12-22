import { ConfigProvider } from 'antd'
import type { ThemeConfig } from 'antd'
import formConfig from '@/integrations/antd/form-config'

// Darker than antd's default blue so text meets WCAG AA contrast (4.5:1)
const theme: ThemeConfig = {
  token: { colorPrimary: '#0958d9', colorLink: '#0958d9' },
}

export const AntdConfigProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  return (
    <ConfigProvider form={formConfig} theme={theme}>
      {children}
    </ConfigProvider>
  )
}
