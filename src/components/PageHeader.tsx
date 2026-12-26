import type { CSSProperties, ReactNode } from "react";
import { Layout, Typography, theme } from "antd";
import { Brand } from "@/components/Brand";
import { useViewport } from "@/lib/useViewport";
import { bottomNavSpace, headerHeights, px } from "@/theme";
import styles from "./PageHeader.module.css";

/** Ширина контента без боковых отступов: шапка и список выровнены по ней. */
export const CONTENT_WIDTH = 800;

/** Ширина меню справа от списка на десктопе. */
export const SIDE_WIDTH = 200;

/** `fill` — на десктопе занять отведённую колонку каркаса без полей: их задаёт каркас. */
function useShellStyle(fill = false): CSSProperties {
  const { token } = theme.useToken();
  const { isDesktop } = useViewport();
  if (fill && isDesktop) return { width: "100%", minWidth: 0 };
  const paddingInline = isDesktop ? token.paddingLG : token.padding;
  return {
    width: "100%",
    maxWidth: CONTENT_WIDTH + paddingInline * 2,
    marginInline: "auto",
    paddingInline,
  };
}

interface PageHeaderProps {
  title: string;
  actions?: ReactNode;
}

export function PageHeader({ title, actions }: PageHeaderProps) {
  const { token } = theme.useToken();
  const { isDesktop } = useViewport();
  const shellStyle = useShellStyle();
  const height = isDesktop ? headerHeights.desktop : headerHeights.mobile;

  return (
    <Layout.Header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 1,
        height: px(height),
        lineHeight: px(height),
        borderBottom: `${px(token.lineWidth)} solid ${token.colorSplit}`,
      }}
    >
      <div className={styles.inner} style={shellStyle}>
        <Brand
          color={token.colorText}
          size={isDesktop ? token.controlHeight : token.controlHeightLG}
        />
        <Typography.Title level={1} className={styles.title}>
          {title}
        </Typography.Title>
        <div className={styles.actions}>{actions}</div>
      </div>
    </Layout.Header>
  );
}

export function PageContent({ children }: { children: ReactNode }) {
  const { token } = theme.useToken();
  const { isDesktop } = useViewport();
  const shellStyle = useShellStyle(true);

  return (
    <main
      style={{
        ...shellStyle,
        paddingTop: token.padding,
        paddingBottom: isDesktop
          ? token.paddingXL
          : `calc(${px(bottomNavSpace)} + env(safe-area-inset-bottom))`,
      }}
    >
      {children}
    </main>
  );
}
