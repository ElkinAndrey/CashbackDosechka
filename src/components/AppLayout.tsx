import { Layout, Menu } from "antd";
import { AppstoreOutlined, BankOutlined, WalletOutlined } from "@ant-design/icons";
import { Link, Outlet, useLocation } from "react-router";

export function AppLayout() {
  const { pathname } = useLocation();

  return (
    <Layout style={{ minHeight: "100vh", background: "#fafafa" }}>
      <Outlet />
      <footer
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#fff",
          borderTop: "1px solid #f0f0f0",
          zIndex: 100,
        }}
      >
        <Menu
          mode="horizontal"
          selectedKeys={[pathname]}
          items={[
            { key: "/", icon: <WalletOutlined />, label: <Link to="/">Кешбеки</Link> },
            { key: "/banks", icon: <BankOutlined />, label: <Link to="/banks">Банки</Link> },
            {
              key: "/categories",
              icon: <AppstoreOutlined />,
              label: <Link to="/categories">Категории</Link>,
            },
          ]}
          style={{
            maxWidth: 800,
            margin: "0 auto",
            background: "transparent",
            borderBottom: "none",
            justifyContent: "center",
          }}
        />
      </footer>
    </Layout>
  );
}
