import {
  ITheme,
  ThemeColors,
  ThemeGradients,
  ThemeSizes,
  ThemeSpacing,
} from './types';

import {THEME as commonTheme} from './theme';

export const COLORS: ThemeColors = {
  // default text color
  text: '#FFFFFF', // White

  // base colors
  /** UI color for #primary */
  primary: '#8B0000', // Firebrick
  /** UI color for #secondary */
  secondary: '#DC143C', // Crimson
  /** UI color for #tertiary */
  tertiary: '#8B0000', // Dark red

  // non-colors
  black: '#1C1C1C', // Very dark gray
  white: '#FFFFFF',

  dark: '#1C1C1C', // Very dark gray
  light: '#FA8072', // Salmon

  // gray variations
  /** UI color for #gray */
  gray: '#A9A9A9', // Dark gray

  // colors variations
  /** UI color for #danger */
  danger: '#B22222', // Firebrick
  /** UI color for #warning */
  warning: '#FFD700', // Gold
  /** UI color for #success */
  success: '#8B0000', // Dark red
  /** UI color for #info */
  info: '#DC143C', // Crimson

  /** UI colors for navigation & card */
  card: '#B22222', // Firebrick
  background: '#8B0000', // Dark red

  /** UI color for shadowColor */
  shadow: '#000000',
  overlay: 'rgba(0,0,0,0.3)',

  /** UI color for input borderColor on focus */
  focus: '#B22222', // Firebrick
  input: '#1C1C1C', // Very dark gray

  /** UI color for switch checked/active color */
  switchOn: '#FFD700', // Gold
  switchOff: '#1C1C1C', // Very dark gray

  /** UI color for checkbox icon checked/active color */
  checkbox: ['#FFD700', '#B22222'], // Gold and Firebrick
  checkboxIcon: '#FFFFFF',

  /** social colors */
  facebook: '#3B5998',
  twitter: '#55ACEE',
  dribbble: '#EA4C89',

  /** icon tint color */
  icon: '#FFD700', // Gold

  /** blur tint color */
  blurTint: 'light',

  /** product link color */
  link: '#B22222', // Firebrick
};

export const GRADIENTS: ThemeGradients = {
  primary: ['#B22222', '#FFD700'], // Firebrick to Gold
  secondary: ['#FFD700', '#DC143C'], // Gold to Crimson
  info: ['#DC143C', '#2152FF'], // Crimson to Blue
  success: ['#8B0000', '#17AD37'], // Dark red to Green
  warning: ['#FFD700', '#F53939'], // Gold to Red
  danger: ['#B22222', '#EA0606'], // Firebrick to Red

  light: ['#FA8072', '#FFD700'], // Salmon to Gold
  dark: ['#1C1C1C', '#141727'], // Very dark gray to Dark

  white: [String(COLORS.white), '#FA8072'], // White to Salmon
  black: [String(COLORS.black), '#141727'], // Very dark gray to Dark

  divider: ['rgba(255,255,255,0.3)', 'rgba(102, 116, 142, 0.6)'],

  // menu colors
  menu: [
    'rgba(255, 255, 255, 0.2)',
    'rgba(112, 125, 149, 0.5)',
    'rgba(255, 255, 255, 0.2)',
  ],
};

export const SIZES: ThemeSizes = {
  // global sizes
  base: 8,
  text: 14,
  radius: 4,
  padding: 20,

  // font sizes
  h1: 44,
  h2: 40,
  h3: 32,
  h4: 24,
  h5: 18,
  p: 16,

  // button sizes
  buttonBorder: 1,
  buttonRadius: 8,
  socialSize: 64,
  socialRadius: 16,
  socialIconSize: 26,

  // button shadow
  shadowOffsetWidth: 0,
  shadowOffsetHeight: 7,
  shadowOpacity: 0.07,
  shadowRadius: 4,
  elevation: 2,

  // input sizes
  inputHeight: 46,
  inputBorder: 1,
  inputRadius: 8,
  inputPadding: 12,

  // card sizes
  cardRadius: 16,
  cardPadding: 10,

  // image sizes
  imageRadius: 14,
  avatarSize: 32,
  avatarRadius: 8,

  // switch sizes
  switchWidth: 50,
  switchHeight: 24,
  switchThumb: 20,

  // checkbox sizes
  checkboxWidth: 18,
  checkboxHeight: 18,
  checkboxRadius: 5,
  checkboxIconWidth: 10,
  checkboxIconHeight: 8,

  // product link size
  linkSize: 12,

  /** font size multiplier: for maxFontSizeMultiplier prop */
  multiplier: 2,
};

export const SPACING: ThemeSpacing = {
  /** xs: 4px */
  xs: SIZES.base * 0.5,
  /** s: 8px */
  s: SIZES.base * 1,
  /** sm: 16px */
  sm: SIZES.base * 2,
  /** m: 24px */
  m: SIZES.base * 3,
  /** md: 32px */
  md: SIZES.base * 4,
  /** l: 40px */
  l: SIZES.base * 5,
  /** xl: 48px */
  xl: SIZES.base * 6,
  /** xxl: 56px */
  xxl: SIZES.base * 7,
};

export const THEME: ITheme = {
  ...commonTheme,
  colors: COLORS,
  gradients: GRADIENTS,
  sizes: {...SIZES, ...commonTheme.sizes, ...SPACING},
};
