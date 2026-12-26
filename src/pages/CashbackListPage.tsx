import { useCallback, useEffect, useMemo, useState } from "react";
import {
  App as AntApp,
  Button,
  Card,
  Empty,
  List,
  Popconfirm,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { BankLogo } from "@/components/BankLogo";
import { AppLogo, PageContent, PageHeader } from "@/components/PageHeader";
import { CashbackForm, type CashbackFormValues } from "@/components/CashbackForm";
import { loadCashbacks, loadRefs, removeCashback, saveCashback } from "@/lib/db";
import { CATEGORY_COLORS, type Cashback, type RefItem } from "@/types";

export function CashbackListPage() {
  const { message } = AntApp.useApp();
  const [cashbacks, setCashbacks] = useState<Cashback[]>([]);
  const [banks, setBanks] = useState<RefItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Cashback | null>(null);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [items, bankItems, categoryItems] = await Promise.all([
        loadCashbacks(),
        loadRefs("banks"),
        loadRefs("categories"),
      ]);
      setCashbacks(items);
      setBanks(bankItems);
      setCategories(categoryItems.map((item) => item.name));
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
    <>
      <PageHeader
        left={<AppLogo />}
        right={
          <Tooltip title="Добавить">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreate}
              aria-label="Добавить"
            />
          </Tooltip>
        }
      />
      <PageContent>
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
                <BankLogo logo={banks.find((bank) => bank.name === item.bank)?.logo} />
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "4px 12px",
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <Typography.Text
                    strong
                    ellipsis
                    style={{ fontSize: 16, flex: "1 1 auto", minWidth: 0 }}
                  >
                    {item.bank}
                  </Typography.Text>
                  <Tag
                    color={CATEGORY_COLORS[item.category] ?? "default"}
                    style={{ marginInlineEnd: 0, flexShrink: 0 }}
                  >
                    {item.category}
                  </Tag>
                </div>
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
        <CashbackForm
          open={formOpen}
          initial={editing}
          saving={saving}
          banks={banks.map((bank) => bank.name)}
          categories={categories}
          onCancel={closeForm}
          onSave={(values) => {
            void handleSave(values);
          }}
        />
      </PageContent>
    </>
  );
}
