import { useEffect, useState, type ReactNode } from "react";
import { theme } from "antd";
import { BankOutlined } from "@ant-design/icons";
import { defaultBankIcon } from "@/lib/bankIcons";

interface BankLogoProps {
  /** Название банка: по нему подбирается фирменный значок. */
  name?: string;
  logo?: Blob;
  /** Фирменный значок по названию отключён. */
  iconOff?: boolean;
  size?: number;
  /** Что показать, когда нет ни своей картинки, ни фирменного значка; по умолчанию — иконка банка. */
  children?: ReactNode;
}

export function BankLogo({ name, logo, iconOff, size, children }: BankLogoProps) {
  const { token } = theme.useToken();
  const boxSize = size ?? token.controlHeightLG;
  const icon = name !== undefined && !iconOff ? defaultBankIcon(name) : undefined;

  return (
    <div
      style={{
        width: boxSize,
        height: boxSize,
        flexShrink: 0,
        borderRadius: token.borderRadiusLG,
        background: logo ? undefined : token.colorFillTertiary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {logo ? (
        <LogoImage logo={logo} />
      ) : icon ? (
        <LogoImg src={icon} alt="" />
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

/** Картинка без полей и рамки: заполняет место под срез, углы скруглены. */
export function LogoImg({ src, alt }: { src: string; alt: string }) {
  const { token } = theme.useToken();

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        borderRadius: token.borderRadiusLG,
        objectFit: "cover",
      }}
    />
  );
}

interface LogoImageProps {
  logo: Blob;
  /** Когда картинка сама является кнопкой, alt описывает действие кнопки. */
  alt?: string;
}

export function LogoImage({ logo, alt = "" }: LogoImageProps) {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(logo);
    setSrc(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [logo]);

  if (!src) return null;

  return <LogoImg src={src} alt={alt} />;
}
