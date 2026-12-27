import { theme, type ThemeConfig } from "antd";

// Анимации antd отключаются там, где в системе включено уменьшение движения
const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const defaultToken = theme.getDesignToken();

const seedToken = {
  fontFamily: `"Golos Text Variable", ${defaultToken.fontFamily}`,
  motion,
  // Стили в *.module.css берут значения токенов из CSS-переменных
  cssVar: true,
};

/** Размеры шрифта antd объявлены как `string | number`, хотя приходят числами. */
const num = (value: string | number): number => (typeof value === "number" ? value : Number(value));

const navIconSize = num(defaultToken.fontSizeHeading3) + 4;
const navGap = defaultToken.marginXXS / 2;
const navFontSize = num(defaultToken.fontSizeSM);
const navLineHeightToken = num(defaultToken.lineHeight);
const navPaddingBlock = defaultToken.paddingXXS + 2;

/** Пункт нижнего меню на телефоне: крупная иконка над подписью. */
export const bottomNavItem = {
  iconSize: navIconSize,
  gap: navGap,
  fontSize: navFontSize,
  lineHeight: navFontSize * navLineHeightToken,
  paddingBlock: navPaddingBlock,
} as const;

/** Высота пункта нижнего меню: отступ, иконка, промежуток и подпись в одну линию. */
const navLineHeight = navPaddingBlock * 2 + navIconSize + navGap + bottomNavItem.lineHeight;

/** Числовые токены — в CSS-значения. */
export const px = (value: number): string => `${String(value)}px`;

/** Место под фиксированное нижнее меню: строка меню, рамка и отступ до неё. */
export const bottomNavSpace = navLineHeight + defaultToken.lineWidth + defaultToken.paddingLG;

/** Шапка на телефоне ниже: места и так мало. */
export const headerHeights = {
  desktop: defaultToken.controlHeight * 2,
  mobile: defaultToken.controlHeightLG + defaultToken.paddingXS * 2,
} as const;

export const themeConfig: ThemeConfig = {
  token: seedToken,
  components: {
    Layout: {
      headerBg: defaultToken.colorBgContainer,
      headerPadding: 0,
      headerHeight: headerHeights.desktop,
      footerBg: defaultToken.colorBgContainer,
      footerPadding: 0,
    },
  },
};
