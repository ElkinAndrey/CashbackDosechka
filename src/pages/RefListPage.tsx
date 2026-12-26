import { useCallback, useEffect, useState } from "react";
import {
  App as AntApp,
  Button,
  Card,
  Empty,
  Input,
  List,
  Modal,
  Popconfirm,
  Tooltip,
  Typography,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { AppLogo, PageContent, PageHeader } from "@/components/PageHeader";
import { loadNames, removeRef, renameRef, saveRef } from "@/lib/db";
import type { RefStore } from "@/types";

const REF_META: Record<
  RefStore,
  { addTitle: string; editTitle: string; placeholder: string; emptyText: string }
> = {
  banks: {
    addTitle: "Добавить банк",
    editTitle: "Изменить банк",
    placeholder: "Например, Райффайзен",
    emptyText: "Пока нет банков — добавьте первый",
  },
  categories: {
    addTitle: "Добавить категорию",
    editTitle: "Изменить категорию",
    placeholder: "Например, Спорттовары",
    emptyText: "Пока нет категорий — добавьте первую",
  },
};

export function RefListPage({ store }: { store: RefStore }) {
  const { message } = AntApp.useApp();
  const meta = REF_META[store];
  const [names, setNames] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setNames(await loadNames(store));
    } finally {
      setLoading(false);
    }
  }, [store]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const openAdd = () => {
    setEditing(null);
    setValue("");
    setFormOpen(true);
  };

  const openEdit = (name: string) => {
    setEditing(name);
    setValue(name);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setValue("");
  };

  const handleSubmit = async () => {
    const name = value.trim();
    if (!name) return;
    if (names.some((n) => n.toLowerCase() === name.toLowerCase() && n !== editing)) {
      void message.warning("Такое значение уже есть");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await renameRef(store, editing, name);
      } else {
        await saveRef(store, name);
      }
      closeForm();
      await refresh();
      void message.success(editing ? "Изменено" : "Добавлено");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (name: string) => {
    await removeRef(store, name);
    await refresh();
    void message.success("Удалено");
  };

  return (
    <>
      <PageHeader
        left={<AppLogo />}
        right={
          <Tooltip title={meta.addTitle}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openAdd}
              aria-label={meta.addTitle}
            />
          </Tooltip>
        }
      />
      <PageContent>
        <List
          loading={loading}
          grid={{ gutter: 8, column: 1 }}
          locale={{ emptyText: <Empty description={meta.emptyText} /> }}
          dataSource={names}
          renderItem={(name) => (
            <List.Item>
              <Card
                size="small"
                hoverable
                styles={{
                  body: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" },
                }}
              >
                <Typography.Text strong ellipsis style={{ fontSize: 16, flex: 1, minWidth: 0 }}>
                  {name}
                </Typography.Text>
                <Tooltip title="Изменить">
                  <Button
                    size="small"
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => {
                      openEdit(name);
                    }}
                  />
                </Tooltip>
                <Popconfirm
                  title={`Удалить «${name}»?`}
                  okText="Удалить"
                  cancelText="Отмена"
                  onConfirm={() => {
                    void handleDelete(name);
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
      </PageContent>
      <Modal
        title={editing ? meta.editTitle : meta.addTitle}
        open={formOpen}
        onOk={() => {
          void handleSubmit();
        }}
        onCancel={closeForm}
        okText={editing ? "Сохранить" : "Добавить"}
        cancelText="Отмена"
        confirmLoading={saving}
        okButtonProps={{ disabled: !value.trim() }}
        destroyOnHidden
      >
        <Input
          placeholder={meta.placeholder}
          value={value}
          maxLength={50}
          autoFocus
          onChange={(e) => {
            setValue(e.target.value);
          }}
          onPressEnter={() => {
            void handleSubmit();
          }}
        />
      </Modal>
    </>
  );
}
