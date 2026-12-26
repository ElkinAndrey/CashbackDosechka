import { Layout, Menu, theme, type MenuProps } from "antd";
import { AppstoreOutlined, BankOutlined, WalletOutlined } from "@ant-design/icons";
import { NavLink, Outlet, useLocation } from "react-router";
import { CONTENT_WIDTH } from "@/components/PageHeader";
import { px } from "@/theme";

const NAV_ITEMS: MenuProps["items"] = [
  {
    key: "/",
    icon: <WalletOutlined aria-hidden />,
    label: <NavLink to="/">Кешбеки</NavLink>,
  },
  {
    key: "/banks",
    icon: <BankOutlined aria-hidden />,
    label: <NavLink to="/banks">Банки</NavLink>,
  },
  {
    key: "/categories",
    icon: <AppstoreOutlined aria-hidden />,
    label: <NavLink to="/categories">Категории</NavLink>,
  },
];

export function AppLayout() {
  const { pathname } = useLocation();
  const { token } = theme.useToken();

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Outlet />
      <Layout.Footer
        style={{
          position: "fixed",
          insetInline: 0,
          bottom: 0,
          zIndex: 1,
          borderTop: `${px(token.lineWidth)} solid ${token.colorBorderSecondary}`,
        }}
      >
        <Menu
          mode="horizontal"
          selectedKeys={[pathname]}
          items={NAV_ITEMS}
          styles={{
            root: {
              maxWidth: CONTENT_WIDTH,
              marginInline: "auto",
              justifyContent: "center",
              borderBottom: "none",
            },
          }}
        />
      </Layout.Footer>
    </Layout>
  );
}
