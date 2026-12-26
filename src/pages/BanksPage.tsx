import { Form } from "antd";
import { useLoaderData } from "react-router";
import { BankLogo } from "@/components/BankLogo";
import { LogoUpload } from "@/components/LogoUpload";
import { RefListPage, type RefTexts } from "@/pages/RefListPage";
import type { RefItem } from "@/types";

const TEXTS: RefTexts = {
  addTitle: "Добавить банк",
  editTitle: "Изменить банк",
  placeholder: "Например, Райффайзен",
  emptyText: "Пока нет банков — добавьте первый",
};

export function BanksPage() {
  const items = useLoaderData<RefItem[]>();
  return (
    <RefListPage
      items={items}
      texts={TEXTS}
      renderLeading={(item) => <BankLogo logo={item.logo} />}
    >
      <Form.Item name="logo" label="Логотип">
        <LogoUpload />
      </Form.Item>
    </RefListPage>
  );
}
