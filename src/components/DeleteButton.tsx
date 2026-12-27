import { useState, type ReactNode } from "react";
import { Button, Popconfirm, Tooltip, type ButtonProps } from "antd";
import { DeleteOutlined } from "@ant-design/icons";

interface DeleteButtonProps {
  confirmTitle: string;
  confirmDescription?: string;
  loading: boolean;
  size?: ButtonProps["size"];
  /** Скрыть значок и показывать подпись «Удалить», например в подвале окна. */
  text?: boolean;
  disabled?: boolean;
  onConfirm: () => void;
}

export function DeleteButton({
  confirmTitle,
  confirmDescription,
  loading,
  size = "small",
  text = false,
  disabled = false,
  onConfirm,
}: DeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);

  // С подписью подсказка не нужна, а у значка она скрыта, пока открыто подтверждение
  let button: ReactNode = (
    <Button
      size={size}
      type="text"
      danger
      icon={text ? undefined : <DeleteOutlined />}
      aria-label={text ? undefined : "Удалить"}
      disabled={disabled}
    >
      {text ? "Удалить" : undefined}
    </Button>
  );
  if (!text) {
    button = (
      <Tooltip title="Удалить" open={confirming ? false : undefined}>
        {button}
      </Tooltip>
    );
  }

  return (
    <Popconfirm
      title={confirmTitle}
      description={confirmDescription}
      okText="Удалить"
      cancelText="Отмена"
      okButtonProps={{ danger: true, loading }}
      onConfirm={onConfirm}
      onOpenChange={setConfirming}
    >
      {button}
    </Popconfirm>
  );
}
