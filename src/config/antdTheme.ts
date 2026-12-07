import { theme, type ThemeConfig } from 'antd';

// Z palette (z_building_mobile lib/core/theme.dart): green primary, orange accent, red alerts.
const lightColors = {
  primary: '#0C6B3E',
  primaryHover: '#0a5a34',
  primaryActive: '#07502D',
  success: '#0C6B3E',
  warning: '#F08A1C',
  error: '#D7262F',
  info: '#0d9488',
};

// Dark mode — dark navy surfaces with a lighter Z green, so it stays readable.
const darkColors = {
  primary: '#2FBF71',
  primaryHover: '#4fd18a',
  primaryActive: '#23a05d',
  success: '#2FBF71',
  warning: '#f5a24a',
  error: '#f04a52',
  info: '#2FBF71',
};

const fontFamily = "Inter, 'IBM Plex Sans Arabic', ui-sans-serif, system-ui, sans-serif";

export const antdTheme: ThemeConfig = {
  token: {
    colorPrimary: lightColors.primary,
    colorPrimaryHover: lightColors.primaryHover,
    colorPrimaryActive: lightColors.primaryActive,
    colorSuccess: lightColors.success,
    colorWarning: lightColors.warning,
    colorError: lightColors.error,
    colorInfo: lightColors.info,
    fontFamily,
    borderRadius: 8,
  },
  components: {
    Layout: {
      siderBg: '#06261a',
      headerBg: '#ffffff',
    },
    Menu: {
      darkItemBg: '#06261a',
      darkSubMenuItemBg: '#06261a',
      darkItemSelectedBg: lightColors.primary,
    },
  },
};

export const antdThemeDark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: darkColors.primary,
    colorPrimaryHover: darkColors.primaryHover,
    colorPrimaryActive: darkColors.primaryActive,
    colorSuccess: darkColors.success,
    colorWarning: darkColors.warning,
    colorError: darkColors.error,
    colorInfo: darkColors.info,
    fontFamily,
    borderRadius: 8,
    colorBgContainer: '#0b1220',
    colorBgLayout: '#01101a',
    colorBgElevated: '#0f1a2b',
    colorBorder: '#152238',
  },
  components: {
    Layout: {
      siderBg: '#01090f',
      headerBg: '#0b1220',
    },
    Menu: {
      darkItemBg: '#01090f',
      darkSubMenuItemBg: '#01090f',
      darkItemSelectedBg: darkColors.primary,
    },
  },
};
