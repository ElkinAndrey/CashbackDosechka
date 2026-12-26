import { useEffect, useState, type ReactNode } from "react";
import { BankOutlined } from "@ant-design/icons";

interface BankLogoProps {
  logo?: Blob;
  size?: number;
  placeholder?: ReactNode;
}

export function BankLogo({ logo, size = 40, placeholder }: BankLogoProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: 8,
        background: "#f5f5f5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {logo ? (
        <LogoImage logo={logo} />
      ) : (
        (placeholder ?? <BankOutlined style={{ fontSize: size / 2, color: "#8c8c8c" }} />)
      )}
    </div>
  );
}

function LogoImage({ logo }: { logo: Blob }) {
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
      alt=""
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        padding: 4,
        objectFit: "contain",
      }}
    />
  );
}
