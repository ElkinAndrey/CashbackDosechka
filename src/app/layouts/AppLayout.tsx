import { useViewport } from "../../shared/lib";
import type { CSSProperties } from "react";
import { Layout, Menu, type MenuProps } from "antd";
import {
  AppstoreOutlined,
  BankOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { NavLink, Outlet, useLocation } from "react-router";
import { CONTENT_WIDTH, SIDE_WIDTH } from "../../shared/ui";
import { bottomNavItem, px } from "../../shared/config";
import styles from "./AppLayout.module.css";

const NAV_ITEMS = [
  { key: "/", label: "Кешбеки", icon: <WalletOutlined /> },
  { key: "/banks", label: "Банки", icon: <BankOutlined /> },
  { key: "/categories", label: "Категории", icon: <AppstoreOutlined /> },
  { key: "/settings", label: "Настройки", icon: <SettingOutlined /> },
  { key: "/help", label: "Справка", icon: <QuestionCircleOutlined /> },
];

const SIDE_NAV_ITEMS: MenuProps["items"] = NAV_ITEMS.map(({ key, label, icon }) => ({
  key,
  icon,
  label: <NavLink to={key}>{label}</NavLink>,
}));

const NAV_LABEL = "Разделы";

/** Адрес экрана первого запуска: пока в нём не сделан выбор, разделы приложения закрыты. */
export const WELCOME_PATH = "/welcome";

const shellVars = {
  "--content-width": px(CONTENT_WIDTH),
  "--side-width": px(SIDE_WIDTH),
  "--nav-icon-size": px(bottomNavItem.iconSize),
  "--nav-gap": px(bottomNavItem.gap),
  "--nav-font-size": px(bottomNavItem.fontSize),
  "--nav-line-height": px(bottomNavItem.lineHeight),
  "--nav-padding": px(bottomNavItem.paddingBlock),
} as CSSProperties;

interface NavProps {
  pathname: string;
}

/** Меню на десктопе: справа под шапкой, рядом со списком. */
function SideNav({ pathname }: NavProps) {
  return (
    <Layout.Sider trigger={null} width={SIDE_WIDTH} className={styles.side}>
      <nav aria-label={NAV_LABEL}>
        <Menu
          className={styles.sideMenu}
          mode="inline"
          selectedKeys={[pathname]}
          items={SIDE_NAV_ITEMS}
        />
      </nav>
    </Layout.Sider>
  );
}

/*
 * Нижнее меню — простые ссылки, а не Menu в горизонтальном режиме:
 * тот пересчитывает и анимирует пункты, и на телефоне меню дёргается
 */
function BottomNav() {
  return (
    <Layout.Footer className={styles.footer}>
      <nav aria-label={NAV_LABEL} className={styles.footerNav}>
        {NAV_ITEMS.map(({ key, label, icon }) => (
          <NavLink
            key={key}
            to={key}
            className={({ isActive }) =>
              isActive ? `${styles.footerLink} ${styles.footerLinkActive}` : styles.footerLink
            }
          >
            <span className={styles.footerIcon}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
    </Layout.Footer>
  );
}

export function AppLayout() {
  const { pathname } = useLocation();
  const { isDesktop } = useViewport();
  // На экране первого запуска меню не нужно: все разделы за ним закрыты
  const hasNav = pathname !== WELCOME_PATH;

  return (
    <Layout hasSider={isDesktop && hasNav} className={styles.shell} style={shellVars}>
      <Layout>
        <Outlet />
      </Layout>
      {hasNav && (isDesktop ? <SideNav pathname={pathname} /> : <BottomNav />)}
    </Layout>
  );
}
