import { Grid } from "antd";

/** `isDesktop` — меню справа под шапкой, `isWide` — строки списка в одну линию. */
export function useViewport() {
  const screens = Grid.useBreakpoint();
  return { isDesktop: screens.lg ?? false, isWide: screens.md ?? false };
}
