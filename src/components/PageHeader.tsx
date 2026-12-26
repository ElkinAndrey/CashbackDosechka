import { Layout, Typography } from "antd";
import { WalletOutlined } from "@ant-design/icons";
import { Link } from "react-router";
import type { ReactNode } from "react";

export function AppLogo() {
  return (
    <Link
      to="/"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        textDecoration: "none",
        color: "inherit",
      }}
    >
      <WalletOutlined style={{ fontSize: 22, color: "#1677ff" }} />
      <Typography.Title level={4} style={{ margin: 0 }}>
        Cashback Dosechka
      </Typography.Title>
    </Link>
  );
}

interface PageHeaderProps {
  left?: ReactNode;
  right?: ReactNode;
}

export function PageHeader({ left, right }: PageHeaderProps) {
  return (
    <Layout.Header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "#fff",
        borderBottom: "1px solid #f0f0f0",
        lineHeight: "normal",
        padding: 0,
      }}
    >
      <div
        style={{
          maxWidth: 848,
          height: "100%",
          margin: "0 auto",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        {left}
        {right}
      </div>
    </Layout.Header>
  );
}

export function PageContent({ children }: { children: ReactNode }) {
  return (
    // 800 — ширина контента шапки, + 48 на боковые отступы, чтобы карточки были вровень с ней
    <div style={{ width: "100%", maxWidth: 848, margin: "0 auto", padding: "16px 24px 88px" }}>
      {children}
    </div>
  );
}
