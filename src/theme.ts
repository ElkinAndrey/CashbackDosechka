import { theme, type ThemeConfig } from "antd";

const globalToken = theme.getDesignToken();

// Высота нижнего меню задаётся через токен, чтобы контент знал, сколько места под ним оставить.
const navLineHeight = globalToken.controlHeightLG + globalToken.marginXS;

/** Числовые токены — в CSS-значения. */
export const px = (value: number): string => `${String(value)}px`;

/** Место под фиксированное нижнее меню: строка меню, рамка и отступ до неё. */
export const bottomNavSpace = navLineHeight + globalToken.lineWidth + globalToken.paddingLG;

export const themeConfig: ThemeConfig = {
  components: {
    Layout: {
      headerBg: globalToken.colorBgContainer,
      headerPadding: 0,
      footerBg: globalToken.colorBgContainer,
      footerPadding: 0,
    },
    Menu: {
      horizontalLineHeight: navLineHeight,
    },
  },
};
