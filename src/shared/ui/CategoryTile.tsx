import { Tag, theme } from "antd";

/** Плашка с первой буквой названия категории. */
export function CategoryTile({ name }: { name: string }) {
  const { token } = theme.useToken();
  return (
    <Tag
      styles={{
        root: {
          display: "grid",
          placeItems: "center",
          width: token.controlHeightLG,
          height: token.controlHeightLG,
          margin: 0,
          borderRadius: token.borderRadiusLG,
          fontSize: token.fontSizeLG,
          fontWeight: token.fontWeightStrong,
        },
      }}
    >
      {name.charAt(0).toUpperCase()}
    </Tag>
  );
}
