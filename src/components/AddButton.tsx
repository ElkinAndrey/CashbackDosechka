import { Button, Tooltip } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useViewport } from "@/lib/useViewport";

interface AddButtonProps {
  /** Название действия, например «Добавить банк»: для скринридера и подсказки на узком экране. */
  title: string;
  onClick: () => void;
}

/** Кнопка добавления в шапке: на узком экране остаётся один значок. */
export function AddButton({ title, onClick }: AddButtonProps) {
  const { isWide } = useViewport();
  return (
    <Tooltip title={isWide ? undefined : title}>
      <Button
        type="primary"
        size={isWide ? "medium" : "large"}
        icon={<PlusOutlined />}
        aria-label={title}
        onClick={onClick}
      >
        {isWide ? "Добавить" : undefined}
      </Button>
    </Tooltip>
  );
}
