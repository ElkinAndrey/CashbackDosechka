import { useViewport } from "@/shared/lib";
import type { CSSProperties, ReactNode } from "react";
import { theme } from "antd";
import { px } from "@/shared/config";

/** Список карточек: каждый элемент лежит на своей поверхности. */
export function Board({ children }: { children: ReactNode }) {
  const { token } = theme.useToken();
  const { isWide } = useViewport();
  return (
    <ul
      role="list"
      style={{
        margin: 0,
        padding: 0,
        listStyle: "none",
        display: "grid",
        gap: px(isWide ? token.margin : token.marginSM),
      }}
    >
      {children}
    </ul>
  );
}

interface BoardCardProps {
  /** Колонки и именованные области сетки карточки; ячейки встают на них через `gridArea`. */
  columns: string;
  areas: string;
  onClick: () => void;
  /** Название карточки для доступного имени кнопки. */
  label: string;
  /** Карточка гаснет, пока идёт удаление. */
  dimmed?: boolean;
  children: ReactNode;
}

/** Карточка целиком нажимается и открывает изменение элемента. */
export function BoardCard({
  columns,
  areas,
  onClick,
  label,
  dimmed = false,
  children,
}: BoardCardProps) {
  const { token } = theme.useToken();
  const { isWide } = useViewport();

  const card: CSSProperties = {
    display: "grid",
    alignItems: "center",
    gridTemplateColumns: columns,
    gridTemplateAreas: areas,
    columnGap: token.marginSM,
    rowGap: token.marginXXS,
    width: "100%",
    padding: `${px(isWide ? token.paddingSM : token.paddingXS)} ${px(token.padding)}`,
    font: "inherit",
    color: token.colorText,
    textAlign: "left",
    background: token.colorBgContainer,
    border: `${px(token.lineWidth)} solid ${token.colorBorderSecondary}`,
    borderRadius: token.borderRadiusLG,
    cursor: "pointer",
    transition: `border-color ${token.motionDurationMid}`,
    opacity: dimmed ? 0.5 : 1,
  };

  return (
    <li>
      <button
        type="button"
        aria-label={label}
        style={card}
        onClick={onClick}
        onMouseEnter={(event) => {
          event.currentTarget.style.borderColor = token.colorPrimaryBorder;
        }}
        onMouseLeave={(event) => {
          event.currentTarget.style.borderColor = token.colorBorderSecondary;
        }}
      >
        {children}
      </button>
    </li>
  );
}
