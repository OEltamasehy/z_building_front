import { theme, type ThemeConfig } from 'antd';

/**
 * Ant Design on the Z app's tokens (z_building_mobile lib/core/theme.dart): ZColors and ZRadius,
 * IBM Plex Sans Arabic, filled inputs on the soft grey surface, 14px corners on controls, 18px cards.
 */
const fontFamily = "'IBM Plex Sans Arabic', 'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif";

const light = {
  primary: '#0B9444',
  primaryHover: '#088A3E',
  primaryActive: '#077A36',
  primarySoft: '#E5F5EB',
  success: '#16A34A',
  warning: '#F08A1C',
  error: '#E5323B',
  info: '#2563EB',
  bg: '#F6F7F9',
  surface: '#FFFFFF',
  surfaceAlt: '#F2F3F6',
  sunken: '#F8F9FA',
  border: '#E7EAEE',
  text: '#141A17',
  muted: '#68716C',
  faint: '#9BA39F',
};

const dark = {
  primary: '#22A85D',
  primaryHover: '#2BBA69',
  primaryActive: '#1B8E4D',
  primarySoft: 'rgba(67,222,121,0.13)',
  success: '#2FB96A',
  warning: '#F5A24A',
  error: '#F05A61',
  info: '#6B93F6',
  bg: '#0D1110',
  surface: '#141A18',
  surfaceAlt: '#1A2220',
  sunken: '#111715',
  border: '#252E2B',
  text: '#E8EEEB',
  muted: '#95A29C',
  faint: '#6C7973',
};

function build(c: typeof light, isDark: boolean): ThemeConfig {
  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: c.primary,
      colorPrimaryHover: c.primaryHover,
      colorPrimaryActive: c.primaryActive,
      colorSuccess: c.success,
      colorWarning: c.warning,
      colorError: c.error,
      colorInfo: c.info,
      colorLink: c.primary,
      colorText: c.text,
      colorTextSecondary: c.muted,
      colorTextTertiary: c.faint,
      colorBgLayout: c.bg,
      colorBgContainer: c.surface,
      colorBgElevated: c.surface,
      colorBorder: c.border,
      colorBorderSecondary: c.border,
      colorSplit: c.border,
      fontFamily,
      fontSize: 14,
      borderRadius: 12,
      borderRadiusLG: 18,
      borderRadiusSM: 8,
      controlHeight: 40,
      controlHeightLG: 48,
      controlOutlineWidth: 3,
      wireframe: false,
    },
    components: {
      Layout: { siderBg: c.surface, headerBg: c.surface, bodyBg: c.bg },
      Menu: {
        itemBg: 'transparent',
        itemSelectedBg: c.primarySoft,
        itemSelectedColor: c.primaryActive,
        itemHoverBg: c.surfaceAlt,
        itemColor: c.muted,
        itemBorderRadius: 12,
        groupTitleColor: c.faint,
      },
      Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none', paddingInline: 18 },
      Input: { colorBgContainer: c.sunken, activeBg: c.surface, hoverBg: c.sunken, paddingBlock: 8 },
      InputNumber: { colorBgContainer: c.sunken, activeBg: c.surface, hoverBg: c.sunken },
      Select: { colorBgContainer: c.sunken, optionSelectedBg: c.primarySoft, optionActiveBg: c.surfaceAlt },
      DatePicker: { colorBgContainer: c.sunken, activeBg: c.surface, hoverBg: c.sunken },
      Table: {
        headerBg: c.sunken,
        headerColor: c.muted,
        headerSplitColor: 'transparent',
        rowHoverBg: isDark ? 'rgba(67,222,121,0.06)' : '#F4FAF6',
        borderColor: c.border,
        cellPaddingBlock: 14,
      },
      Modal: { borderRadiusLG: 20, titleFontSize: 18 },
      Drawer: { colorBgElevated: c.surface },
      Tag: { borderRadiusSM: 99 },
      Switch: { colorPrimary: c.primary, colorPrimaryHover: c.primaryHover },
      Pagination: { itemActiveBg: c.primary, borderRadius: 10 },
      Descriptions: { labelBg: c.sunken, titleColor: c.text },
      Tooltip: { borderRadius: 10 },
      Segmented: { itemSelectedBg: c.surface, trackBg: c.surfaceAlt, borderRadius: 99, borderRadiusSM: 99 },
    },
  };
}

export const antdTheme: ThemeConfig = build(light, false);
export const antdThemeDark: ThemeConfig = build(dark, true);
