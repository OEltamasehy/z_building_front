import { theme, type ThemeConfig } from 'antd';

/**
 * Ant Design on the Z app's tokens (z_building_mobile lib/core/theme.dart): ZColors and ZRadius,
 * IBM Plex Sans Arabic, filled inputs on the soft surface, 14px corners on controls.
 */
const fontFamily = "'IBM Plex Sans Arabic', 'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif";

const light = {
  primary: '#0C6B3E',
  primaryHover: '#0a5c35',
  primaryActive: '#07502D',
  success: '#1F9D55',
  warning: '#F08A1C',
  error: '#D7262F',
  info: '#2563EB',
  bg: '#F4F6F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F0F3F1',
  sunken: '#F7F9F8',
  border: '#E3E8E5',
  text: '#14211B',
  muted: '#66766E',
  faint: '#9AA7A0',
};

const dark = {
  primary: '#2FBF71',
  primaryHover: '#4cd089',
  primaryActive: '#23A05D',
  success: '#2FBF71',
  warning: '#F5A24A',
  error: '#F04A52',
  info: '#6B93F6',
  bg: '#0B1310',
  surface: '#111C17',
  surfaceAlt: '#16231D',
  sunken: '#0E1814',
  border: '#22332B',
  text: '#E7EFEB',
  muted: '#93A69C',
  faint: '#6E8278',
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
      borderRadiusLG: 20,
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
        itemSelectedBg: c.primary,
        itemSelectedColor: '#ffffff',
        itemHoverBg: c.surfaceAlt,
        itemColor: c.muted,
        itemBorderRadius: 12,
        groupTitleColor: c.faint,
      },
      Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none', paddingInline: 18 },
      Input: { colorBgContainer: c.sunken, activeBg: c.surface, hoverBg: c.sunken, paddingBlock: 8 },
      InputNumber: { colorBgContainer: c.sunken, activeBg: c.surface, hoverBg: c.sunken },
      Select: { colorBgContainer: c.sunken, optionSelectedBg: isDark ? 'rgba(47,191,113,0.16)' : '#E6F2EB', optionActiveBg: c.surfaceAlt },
      DatePicker: { colorBgContainer: c.sunken, activeBg: c.surface, hoverBg: c.sunken },
      Table: {
        headerBg: c.sunken,
        headerColor: c.muted,
        headerSplitColor: 'transparent',
        rowHoverBg: isDark ? 'rgba(47,191,113,0.07)' : '#F3F9F5',
        borderColor: c.border,
        cellPaddingBlock: 14,
      },
      Modal: { borderRadiusLG: 22, titleFontSize: 18 },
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
