import { useState } from "react";
import { Button, Popconfirm, Tooltip } from "antd";
import { DeleteOutlined } from "@ant-design/icons";

interface DeleteButtonProps {
  confirmTitle: string;
  confirmDescription?: string;
  loading: boolean;
  onConfirm: () => void;
}

export function DeleteButton({
  confirmTitle,
  confirmDescription,
  loading,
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
        <Button size="small" type="text" danger icon={<DeleteOutlined />} aria-label="Удалить" />
      </Tooltip>
    </Popconfirm>
  );
}
