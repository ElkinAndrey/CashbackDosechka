import type { CSSProperties, ReactNode } from "react";
import { Flex, Layout, Typography, theme } from "antd";
import { WalletOutlined } from "@ant-design/icons";
import { Link } from "react-router";
import { bottomNavSpace, px } from "@/theme";

/** Ширина контента без боковых отступов: шапка, список и нижнее меню выровнены по ней. */
export const CONTENT_WIDTH = 800;

function useShellStyle(): CSSProperties {
  const { token } = theme.useToken();
  return {
    maxWidth: CONTENT_WIDTH + token.paddingLG * 2,
    marginInline: "auto",
    paddingInline: token.paddingLG,
  };
}

function AppLogo() {
  const { token } = theme.useToken();
  return (
    <Link
      to="/"
      style={{
        display: "flex",
        alignItems: "center",
        gap: token.marginXS,
        textDecoration: "none",
      }}
    >
      <WalletOutlined
        aria-hidden
        style={{ fontSize: token.fontSizeHeading4, color: token.colorPrimary }}
      />
      <Typography.Title level={4} styles={{ root: { margin: 0 } }}>
        Cashback Dosechka
      </Typography.Title>
    </Link>
  );
}

interface PageHeaderProps {
  actions?: ReactNode;
}

export function PageHeader({ actions }: PageHeaderProps) {
  const shellStyle = useShellStyle();
  const { token } = theme.useToken();
  return (
    <Layout.Header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 1,
        borderBottom: `${px(token.lineWidth)} solid ${token.colorBorderSecondary}`,
      }}
    >
      <Flex align="center" justify="space-between" style={{ ...shellStyle, height: "100%" }}>
        <AppLogo />
        {actions}
      </Flex>
    </Layout.Header>
  );
}

export function PageContent({ children }: { children: ReactNode }) {
  const shellStyle = useShellStyle();
  const { token } = theme.useToken();
  return (
    <main style={{ ...shellStyle, paddingTop: token.padding, paddingBottom: bottomNavSpace }}>
      {children}
    </main>
  );
}
