import { useState } from "react";
import { Button, Popconfirm, Tooltip, type ButtonProps } from "antd";
import { DeleteOutlined } from "@ant-design/icons";

interface DeleteButtonProps {
  confirmTitle: string;
  confirmDescription?: string;
  loading: boolean;
  size?: ButtonProps["size"];
  onConfirm: () => void;
}

export function DeleteButton({
  confirmTitle,
  confirmDescription,
  loading,
  size = "small",
  onConfirm,
}: DeleteButtonProps) {
  // Пока открыто подтверждение, подсказка скрыта: иначе она всплывает поверх кнопки «Удалить»
  const [confirming, setConfirming] = useState(false);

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
      <Tooltip title="Удалить" open={confirming ? false : undefined}>
        <Button size={size} type="text" danger icon={<DeleteOutlined />} aria-label="Удалить" />
      </Tooltip>
    </Popconfirm>
  );
}
