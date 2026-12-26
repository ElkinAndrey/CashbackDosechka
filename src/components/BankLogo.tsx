import { useEffect, useState, type ReactNode } from "react";
import { theme } from "antd";
import { BankOutlined } from "@ant-design/icons";

interface BankLogoProps {
  logo?: Blob;
  size?: number;
  /** Что показать, когда логотипа нет; по умолчанию — иконка банка. */
  children?: ReactNode;
}

export function BankLogo({ logo, size, children }: BankLogoProps) {
  const { token } = theme.useToken();
  const boxSize = size ?? token.controlHeightLG;
  return (
    <div
      style={{
        width: boxSize,
        height: boxSize,
        flexShrink: 0,
        borderRadius: token.borderRadiusLG,
        background: token.colorFillTertiary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {logo ? (
        <LogoImage logo={logo} />
      ) : (
        (children ?? (
          <BankOutlined
            aria-hidden
            style={{ fontSize: boxSize / 2, color: token.colorTextTertiary }}
          />
        ))
      )}
    </div>
  );
}

interface LogoImageProps {
  logo: Blob;
  /** Когда картинка сама является кнопкой, alt описывает действие кнопки. */
  alt?: string;
}

export function LogoImage({ logo, alt = "" }: LogoImageProps) {
  const { token } = theme.useToken();
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(logo);
    setSrc(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [logo]);

  if (!src) return null;

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        padding: token.paddingXXS,
        objectFit: "contain",
      }}
    />
  );
}
