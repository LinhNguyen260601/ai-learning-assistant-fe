import { StyleProvider } from '@ant-design/cssinjs'
import { ConfigProvider } from 'antd'
import formConfig from '@/integrations/antd/form-config'
import { theme } from '@/integrations/antd/theme'

export const AntdConfigProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  return (
    <StyleProvider layer>
      <ConfigProvider form={formConfig} theme={theme}>
        {children}
      </ConfigProvider>
    </StyleProvider>
  )
}

// Static calls such as `message.success()` render outside the app tree, so they
// need the same theme and layer passed in here
ConfigProvider.config({
  holderRender: (children) => (
    <AntdConfigProvider>{children}</AntdConfigProvider>
  ),
})
