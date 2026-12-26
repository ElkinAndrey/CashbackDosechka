import type { CSSProperties, ReactNode } from "react";
import { theme } from "antd";
import { px } from "@/theme";
import { useViewport } from "@/lib/useViewport";

type BoardStyle = CSSProperties & { "--board-divider": string };

/** Список на одной поверхности: строки разделены линиями, а не разнесены по карточкам. */
export function Board({ children }: { children: ReactNode }) {
  const { token } = theme.useToken();
  return (
    <ul
      className="board"
      role="list"
      style={
        {
          "--board-divider": `${px(token.lineWidth)} solid ${token.colorSplit}`,
          "margin": 0,
          "padding": 0,
          "background": token.colorBgContainer,
          "border": `${px(token.lineWidth)} solid ${token.colorBorderSecondary}`,
          "borderRadius": token.borderRadiusLG,
        } as BoardStyle
      }
    >
      {children}
    </ul>
  );
}

interface BoardRowProps {
  /** Колонки и именованные области сетки строки; ячейки встают на них через `gridArea`. */
  columns: string;
  areas: string;
  rows?: string;
  /** Строка гаснет, пока идёт удаление. */
  dimmed?: boolean;
  children: ReactNode;
}

export function BoardRow({ columns, areas, rows, dimmed = false, children }: BoardRowProps) {
  const { token } = theme.useToken();
  const { isWide } = useViewport();
  return (
    <li
      style={{
        display: "grid",
        columnGap: token.marginSM,
        rowGap: token.marginXXS,
        alignItems: "center",
        gridTemplateColumns: columns,
        gridTemplateRows: rows,
        gridTemplateAreas: areas,
        padding: `${px(isWide ? token.paddingSM : token.paddingXS)} ${px(token.padding)}`,
        opacity: dimmed ? 0.5 : 1,
      }}
    >
      {children}
    </li>
  );
}
