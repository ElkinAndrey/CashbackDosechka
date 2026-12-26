import { Button, Tooltip, theme } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { DeleteButton } from "@/components/DeleteButton";
import { useViewport } from "@/lib/useViewport";

interface RowActionsProps {
  confirmTitle: string;
  confirmDescription?: string;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

/** Изменение и удаление в конце строки списка. */
export function RowActions({
  confirmTitle,
  confirmDescription,
  deleting,
  onEdit,
  onDelete,
}: RowActionsProps) {
  const { token } = theme.useToken();
  const { isWide } = useViewport();
  // На телефоне кнопки крупнее и с промежутком: по маленьким вплотную легко промахнуться мимо «Удалить»
  const size = isWide ? "small" : "medium";

  return (
    <div
      style={{ gridArea: "actions", display: "flex", flexShrink: 0, columnGap: token.marginXXS }}
    >
      <Tooltip title="Изменить">
        <Button
          size={size}
          type="text"
          icon={<EditOutlined />}
          aria-label="Изменить"
          onClick={onEdit}
        />
      </Tooltip>
      <DeleteButton
        confirmTitle={confirmTitle}
        confirmDescription={confirmDescription}
        loading={deleting}
        size={size}
        onConfirm={onDelete}
      />
    </div>
  );
}
