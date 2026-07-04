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
  text: '#F7FAFC',

  // base colors
  /** UI color for #primary */
  primary: '#EF1C1C',
  /** UI color for #secondary */
  secondary: '#A0AEC0',
  /** UI color for #tertiary */
  tertiary: '#E8AE4C',

  // non-colors
  black: '#1A202C',
  white: '#FFFFFF',

  dark: '#1A202C',
  light: '#F7FAFC',

  // gray variations
  /** UI color for #gray */
  gray: '#718096',

  // colors variations
  /** UI color for #danger */
  danger: '#FE2E2E',
  /** UI color for #warning */
  warning: '#F6E05E',
  /** UI color for #success */
  success: '#68D391',
  /** UI color for #info */
  info: '#63B3ED',

  /** UI colors for navigation & card */
  card: '#2D3748',
  background: '#1A202C',

  /** UI color for shadowColor */
  shadow: '#000000',
  overlay: 'rgba(255,255,255,0.3)',

  /** UI color for input borderColor on focus */
  focus: '#EF1C1C',
  input: '#F7FAFC',

  /** UI color for switch checked/active color */
  switchOn: '#CBD5E0',
  switchOff: '#4A5568',

  /** UI color for checkbox icon checked/active color */
  checkbox: ['#CBD5E0', '#4A5568'],
  checkboxIcon: '#4A5568',

  /** social colors */
  facebook: '#3B5998',
  twitter: '#55ACEE',
  dribbble: '#EA4C89',

  /** icon tint color */
  icon: '#CBD5E0',

  /** blur tint color */
  blurTint: 'dark',

  /** product link color */
  link: '#EF1C1C',
};

export const GRADIENTS: ThemeGradients = {
  primary: ['#EF1C1C', '#991B1B'],
  secondary: ['#A8B8D8', '#627594'],
  info: ['#21D4FD', '#2152FF'],
  success: ['#98EC2D', '#17AD37'],
  warning: ['#FBCF33', '#F53939'],
  danger: ['#FF667C', '#EA0606'],

  light: ['#3A416F', '#1A202C'],
  dark: ['#2D3748', '#1A202C'],

  white: [String(COLORS.white), '#EBEFF4'],
  black: [String(COLORS.black), '#141727'],

  divider: ['rgba(245,245,245,0.3)', 'rgba(245,245,245,0.6)'],

  // menu colors
  menu: [
    'rgba(245,245,245,0.2)',
    'rgba(60, 84, 107, 0.5)',
    'rgba(245,245,245,0.2)',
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
