import { theme } from "antd";
import { WalletFilled } from "@ant-design/icons";

interface BrandMarkProps {
  size: number;
}

/** Плашка с кошельком: эмблема приложения. */
export function BrandMark({ size }: BrandMarkProps) {
  const { token } = theme.useToken();
  const scale = size / token.controlHeight;
  return (
    <span
      aria-hidden
      style={{
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: token.borderRadius * scale,
        background: token.colorPrimary,
        color: token.colorWhite,
        fontSize: token.fontSizeXL * scale,
      }}
    >
      <WalletFilled />
    </span>
  );
}
