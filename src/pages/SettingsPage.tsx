import { useState } from "react";
import { Button, Modal } from "antd";
import { useNavigation, useSubmit } from "react-router";
import { PageContent, PageHeader } from "@/components/PageHeader";

const RESET_INTENT = "reset";

export function SettingsPage() {
  const submit = useSubmit();
  const navigation = useNavigation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const resetting =
    navigation.state !== "idle" && navigation.formData?.get("intent") === RESET_INTENT;

  return (
    <>
      <PageHeader title="Настройки" />
      <PageContent>
        <Button
          danger
          block
          size="large"
          loading={resetting}
          onClick={() => {
            setConfirmOpen(true);
          }}
        >
          Сбросить все данные
        </Button>
      </PageContent>
      <Modal
        title="Удалить все данные?"
        open={confirmOpen}
        centered
        okText="Сбросить"
        cancelText="Отмена"
        okButtonProps={{ danger: true }}
        onCancel={() => {
          setConfirmOpen(false);
        }}
        onOk={() => {
          void submit({ intent: RESET_INTENT }, { method: "post" });
        }}
      >
        Банки, категории и кешбеки будут удалены безвозвратно
      </Modal>
    </>
  );
}
