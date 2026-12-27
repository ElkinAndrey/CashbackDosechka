import { useEffect, useMemo, type ReactNode } from "react";
import { Alert, Form, Input, Modal, Space, type ModalProps } from "antd";
import { DeleteButton } from "@/shared/ui";
import type { RefItem } from "@/entities/cashbacks";

const MAX_NAME_LENGTH = 50;

interface RefFormProps {
  open: boolean;
  title: string;
  placeholder: string;
  initial: RefItem | null;
  saving: boolean;
  /** Названия, которые уже заняты. */
  names: string[];
  onCancel: () => void;
  onSubmit: (item: RefItem) => void;
  /** Удаление существующего элемента; у нового его нет. */
  onDelete?: () => void;
  deleting?: boolean;
  /** Объяснение, почему элемент нельзя удалить; выключает кнопку удаления. */
  deleteBlockReason?: string;
  /** Дополнительные поля формы. */
  children?: ReactNode;
}

export function RefForm({
  open,
  title,
  placeholder,
  initial,
  saving,
  names,
  onCancel,
  onSubmit,
  onDelete,
  deleting = false,
  deleteBlockReason,
  children,
}: RefFormProps) {
  const [form] = Form.useForm<RefItem>();
  const initialName = initial?.name;

  const takenNames = useMemo(() => {
    const others = names.filter((name) => name !== initialName);
    return new Set(others.map((name) => name.toLowerCase()));
  }, [names, initialName]);

  useEffect(() => {
    if (!open) return;
    // Хранилище формы переживает закрытие, поэтому сначала сброс — иначе в поле останется прошлое значение
    form.resetFields();
    if (initial) {
      form.setFieldsValue(initial);
    }
  }, [open, initial, form]);

  const validateName = (_: unknown, value: string | undefined) => {
    const name = value?.trim().toLowerCase();
    const isTaken = name !== undefined && takenNames.has(name);
    return isTaken ? Promise.reject(new Error("Такое название уже есть")) : Promise.resolve();
  };

  const footer: ModalProps["footer"] = (_, { CancelBtn, OkBtn }) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      {initialName && onDelete ? (
        <DeleteButton
          confirmTitle={`Удалить «${initialName}»?`}
          loading={deleting}
          text
          disabled={deleteBlockReason !== undefined}
          onConfirm={onDelete}
        />
      ) : null}
      <Space size="small">
        <CancelBtn />
        <OkBtn />
      </Space>
    </div>
  );

  const handleFinish = (values: RefItem) => {
    onSubmit({ ...values, name: values.name.trim() });
  };

  return (
    <Modal
      title={title}
      open={open}
      centered
      onCancel={onCancel}
      okText={initial ? "Сохранить" : "Добавить"}
      cancelText="Отмена"
      okButtonProps={{ htmlType: "submit" }}
      confirmLoading={saving}
      destroyOnHidden
      footer={footer}
      // Форма оборачивает всё окно, чтобы кнопка ОК отправляла её как обычный submit
      modalRender={(dom) => (
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          scrollToFirstError={{ focus: true }}
          onFinish={handleFinish}
        >
          {dom}
        </Form>
      )}
    >
      {deleteBlockReason ? (
        <Alert type="warning" showIcon title={deleteBlockReason} style={{ marginBottom: 16 }} />
      ) : null}
      <Form.Item
        name="name"
        label="Название"
        rules={[
          { required: true, whitespace: true, message: "Введите название" },
          { validator: validateName },
        ]}
      >
        <Input placeholder={placeholder} maxLength={MAX_NAME_LENGTH} autoComplete="off" />
      </Form.Item>
      {children}
    </Modal>
  );
}
