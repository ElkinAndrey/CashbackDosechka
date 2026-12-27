import { useEffect } from "react";
import { Form, InputNumber, Modal, Select, Space } from "antd";
import { DeleteButton } from "@/shared/ui";
import type { Cashback } from "@/entities/cashbacks";

export interface CashbackFormValues {
  bank: string;
  category: string;
  percent: number;
}

interface CashbackFormProps {
  open: boolean;
  initial: Cashback | null;
  saving: boolean;
  banks: string[];
  categories: string[];
  onCancel: () => void;
  onSubmit: (values: CashbackFormValues) => void;
  /** Удаление существующего кешбека; у нового его нет. */
  onDelete?: () => void;
  deleting?: boolean;
  deleteDescription?: string;
}

export function CashbackForm({
  open,
  initial,
  saving,
  banks,
  categories,
  onCancel,
  onSubmit,
  onDelete,
  deleting = false,
  deleteDescription,
}: CashbackFormProps) {
  const [form] = Form.useForm<CashbackFormValues>();

  useEffect(() => {
    if (!open) return;
    if (initial) {
      form.setFieldsValue({
        bank: initial.bank,
        category: initial.category,
        percent: initial.percent,
      });
    } else {
      form.resetFields();
    }
  }, [open, initial, form]);

  return (
    <Modal
      title={initial ? "Изменить кешбек" : "Новый кешбек"}
      open={open}
      centered
      onCancel={onCancel}
      okText="Сохранить"
      cancelText="Отмена"
      okButtonProps={{ htmlType: "submit" }}
      confirmLoading={saving}
      destroyOnHidden
      footer={(_, { CancelBtn, OkBtn }) => (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {onDelete ? (
            <DeleteButton
              confirmTitle="Удалить кешбек?"
              confirmDescription={deleteDescription}
              loading={deleting}
              text
              onConfirm={onDelete}
            />
          ) : null}
          <Space size="small">
            <CancelBtn />
            <OkBtn />
          </Space>
        </div>
      )}
      // Форма оборачивает всё окно, чтобы его кнопка «Сохранить» отправляла её как обычный submit
      modalRender={(dom) => (
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={{ percent: 1 }}
          scrollToFirstError={{ focus: true }}
          onFinish={onSubmit}
        >
          {dom}
        </Form>
      )}
    >
      <Form.Item name="bank" label="Банк" rules={[{ required: true, message: "Выберите банк" }]}>
        <Select
          placeholder="Выберите банк"
          options={banks.map((bank) => ({ value: bank, label: bank }))}
        />
      </Form.Item>
      <Form.Item
        name="category"
        label="Категория"
        rules={[{ required: true, message: "Выберите категорию" }]}
      >
        <Select
          placeholder="Выберите категорию"
          options={categories.map((category) => ({ value: category, label: category }))}
        />
      </Form.Item>
      <Form.Item
        name="percent"
        label="Процент кешбека"
        rules={[{ required: true, message: "Укажите процент" }]}
      >
        <InputNumber min={0} max={100} step={0.5} suffix="%" style={{ width: "100%" }} />
      </Form.Item>
    </Modal>
  );
}
