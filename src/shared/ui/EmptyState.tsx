import type { ReactNode } from "react";
import { Empty, theme } from "antd";

interface EmptyStateProps {
  text: string;
  /** Приглашение к действию: пустой список — повод добавить первое. */
  action: ReactNode;
}

export function EmptyState({ text, action }: EmptyStateProps) {
  const { token } = theme.useToken();
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={text}
      style={{ paddingBlock: token.paddingXL }}
    >
      {action}
    </Empty>
  );
}
