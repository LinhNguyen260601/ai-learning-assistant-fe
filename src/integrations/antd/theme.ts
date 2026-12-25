import type { ThemeConfig } from 'antd'
import { tokens } from '@/integrations/antd/tokens'

// Overlays (menus, modals, messages) get a thin line instead of a soft shadow
const overlayLine = `0 0 0 1px ${tokens.line}`

export const theme: ThemeConfig = {
  token: {
    colorPrimary: tokens.primary,
    colorLink: tokens.primary,
    // antd draws its focus ring with these two; keep it equal to styles.css
    colorPrimaryBorder: tokens.primary,
    lineWidthFocus: 2,
    colorInfo: tokens.primary,
    colorSuccess: tokens.primary,
    colorError: tokens.danger,
    colorText: tokens.ink,
    colorTextHeading: tokens.ink,
    colorTextSecondary: tokens.muted,
    colorTextDescription: tokens.muted,
    colorTextPlaceholder: tokens.muted,
    colorBgLayout: tokens.page,
    colorBorder: tokens.line,
    colorBorderSecondary: tokens.line,
    borderRadius: tokens.radiusControl,
    borderRadiusLG: tokens.radiusControl,
    fontFamily: 'var(--font-sans)',
    fontSize: tokens.fontSize,
    controlHeight: 40,
    controlHeightLG: 48,
    boxShadow: overlayLine,
    boxShadowSecondary: overlayLine,
    boxShadowTertiary: 'none',
  },
  components: {
    Button: {
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
      fontWeight: 600,
    },
    Tabs: {
      horizontalMargin: '0',
      horizontalItemPadding: '8px 14px',
      horizontalItemGutter: 4,
      itemColor: tokens.muted,
      itemHoverColor: tokens.ink,
    },
    Radio: { buttonCheckedBg: tokens.primarySoft },
    Form: { labelColor: tokens.ink },
  },
}
