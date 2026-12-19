import { useCallback, useEffect, useMemo, useState } from "react";
import {
  App as AntApp,
  Button,
  Card,
  ConfigProvider,
  Empty,
  Layout,
  List,
  Popconfirm,
  Space,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined, WalletOutlined } from "@ant-design/icons";
import ruRu from "antd/locale/ru_RU";
import { CashbackForm, type CashbackFormValues } from "@/components/CashbackForm";
import { loadCashbacks, removeCashback, saveCashback } from "@/lib/db";
import { CATEGORY_COLORS, type Cashback } from "@/types";

function CashbackList() {
  const { message } = AntApp.useApp();
  const [cashbacks, setCashbacks] = useState<Cashback[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Cashback | null>(null);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const items = await loadCashbacks();
      setCashbacks(items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const sorted = useMemo(() => [...cashbacks].sort((a, b) => b.percent - a.percent), [cashbacks]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (record: Cashback) => {
    setEditing(record);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleSave = async (values: CashbackFormValues) => {
    setSaving(true);
    try {
      const record: Cashback = editing
        ? { ...editing, ...values }
        : { id: crypto.randomUUID(), ...values };
      await saveCashback(record);
      setFormOpen(false);
      setEditing(null);
      await refresh();
      void message.success("Кешбек сохранён");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await removeCashback(id);
    await refresh();
    void message.success("Кешбек удалён");
  };

  return (
    <Layout style={{ minHeight: "100vh", background: "#fafafa" }}>
      <Layout.Header
        style={{
          background: "#fff",
          borderBottom: "1px solid #f0f0f0",
          lineHeight: "normal",
          padding: "0 24px",
        }}
      >
        <div
          style={{
            maxWidth: 800,
            height: "100%",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <Space>
            <WalletOutlined style={{ fontSize: 22, color: "#1677ff" }} />
            <Typography.Title level={4} style={{ margin: 0 }}>
              Cashback Dosechka
            </Typography.Title>
          </Space>
          <Tooltip title="Добавить">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreate}
              aria-label="Добавить"
            />
          </Tooltip>
        </div>
      </Layout.Header>
      <Layout.Content style={{ padding: 24 }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <List
            loading={loading}
            grid={{ gutter: 8, column: 1 }}
            locale={{
              emptyText: <Empty description="Пока нет кешбеков — добавьте первый" />,
            }}
            dataSource={sorted}
            renderItem={(item) => (
              <List.Item>
                <Card
                  size="small"
                  hoverable
                  styles={{
                    body: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" },
                  }}
                >
                  <Typography.Text strong ellipsis style={{ fontSize: 16, flex: 1, minWidth: 0 }}>
                    {item.bank}
                  </Typography.Text>
                  <Tag
                    color={CATEGORY_COLORS[item.category] ?? "default"}
                    style={{ marginInlineEnd: 0, flexShrink: 0 }}
                  >
                    {item.category}
                  </Tag>
                  <Typography.Text type="success" strong style={{ fontSize: 20, flexShrink: 0 }}>
                    {item.percent}%
                  </Typography.Text>
                  <Tooltip title="Изменить">
                    <Button
                      size="small"
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => {
                        openEdit(item);
                      }}
                    />
                  </Tooltip>
                  <Popconfirm
                    title="Удалить кешбек?"
                    description={`«${item.bank}» — ${item.category}`}
                    okText="Удалить"
                    cancelText="Отмена"
                    onConfirm={() => {
                      void handleDelete(item.id);
                    }}
                  >
                    <Tooltip title="Удалить">
                      <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                    </Tooltip>
                  </Popconfirm>
                </Card>
              </List.Item>
            )}
          />
        </div>
      </Layout.Content>
      <CashbackForm
        open={formOpen}
        initial={editing}
        saving={saving}
        onCancel={closeForm}
        onSave={(values) => {
          void handleSave(values);
        }}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <ConfigProvider locale={ruRu}>
      <AntApp>
        <CashbackList />
      </AntApp>
    </ConfigProvider>
  );
}
