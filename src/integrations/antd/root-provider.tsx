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
      <ConfigProvider form={formConfig} theme={theme} iconPrefixCls="anticon">
        {children}
      </ConfigProvider>
    </StyleProvider>
  )
}

// Static calls such as `message.success()` render outside the app tree, so they
// need the same theme and layer passed in here.
// antd wraps them in one more provider that has no layer. Its icon styles would
// beat the layered icon colours, so it gets a class name that no icon uses.
ConfigProvider.config({
  iconPrefixCls: 'anticon-unlayered',
  holderRender: (children) => (
    <AntdConfigProvider>{children}</AntdConfigProvider>
  ),
})
