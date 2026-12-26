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
  Upload,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { BankLogo } from "@/components/BankLogo";
import { AppLogo, PageContent, PageHeader } from "@/components/PageHeader";
import { loadRefs, removeRef, renameRef, saveRef } from "@/lib/db";
import type { RefItem, RefStore } from "@/types";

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
  const isBanks = store === "banks";
  const [items, setItems] = useState<RefItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [logo, setLogo] = useState<RefItem["logo"]>();
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await loadRefs(store));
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
    setLogo(undefined);
    setFormOpen(true);
  };

  const openEdit = (item: RefItem) => {
    setEditing(item.name);
    setValue(item.name);
    setLogo(item.logo);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setValue("");
    setLogo(undefined);
  };

  const handleSubmit = async () => {
    const name = value.trim();
    if (!name) return;
    if (
      items.some((item) => item.name.toLowerCase() === name.toLowerCase() && item.name !== editing)
    ) {
      void message.warning("Такое значение уже есть");
      return;
    }
    setSaving(true);
    try {
      if (editing && editing !== name) {
        await renameRef(store, editing, name);
      }
      await saveRef(store, { name, logo });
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
          dataSource={items}
          renderItem={(item) => (
            <List.Item>
              <Card
                size="small"
                hoverable
                styles={{
                  body: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" },
                }}
              >
                {isBanks && <BankLogo logo={item.logo} />}
                <Typography.Text strong ellipsis style={{ fontSize: 16, flex: 1, minWidth: 0 }}>
                  {item.name}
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
                  title={`Удалить «${item.name}»?`}
                  okText="Удалить"
                  cancelText="Отмена"
                  onConfirm={() => {
                    void handleDelete(item.name);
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
        {isBanks && (
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16 }}>
            <Upload
              accept="image/*"
              showUploadList={false}
              beforeUpload={(file) => {
                if (!file.type.startsWith("image/")) {
                  void message.warning("Можно загрузить только изображение");
                  return Upload.LIST_IGNORE;
                }
                setLogo(file);
                return false;
              }}
            >
              <div style={{ cursor: "pointer" }}>
                <BankLogo
                  logo={logo}
                  size={96}
                  placeholder={
                    <div style={{ textAlign: "center", color: "#8c8c8c" }}>
                      <PlusOutlined style={{ fontSize: 20 }} />
                      <div style={{ marginTop: 4, fontSize: 12 }}>Загрузить</div>
                    </div>
                  }
                />
              </div>
            </Upload>
            <div>
              <Typography.Text type="secondary">
                {logo ? "Нажмите, чтобы заменить картинку" : "Нажмите, чтобы выбрать картинку"}
              </Typography.Text>
              {logo && (
                <div>
                  <Button
                    type="link"
                    danger
                    size="small"
                    style={{ padding: 0 }}
                    onClick={() => {
                      setLogo(undefined);
                    }}
                  >
                    Удалить картинку
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
