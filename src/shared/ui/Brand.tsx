import type { CSSProperties } from "react";
import { theme } from "antd";
import { Link } from "react-router";
import { BrandMark } from "./BrandMark";
import styles from "./Brand.module.css";

interface BrandProps {
  color: CSSProperties["color"];
  /** Сторона эмблемы: подбирается под высоту соседних элементов шапки. */
  size: number;
}

/** Эмблема с названием — ссылка на главную. */
export function Brand({ color, size }: BrandProps) {
  const { token } = theme.useToken();
  return (
    <Link
      to="/"
      className={styles.brand}
      aria-label="Cashback Dosechka"
      translate="no"
      style={{
        color,
        gap: token.marginXS,
        fontSize: token.fontSizeLG,
        fontWeight: token.fontWeightStrong,
      }}
    >
      <BrandMark size={size} />
      <span>Cashback Dosechka</span>
    </Link>
  );
}
