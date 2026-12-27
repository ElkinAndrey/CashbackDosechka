import { Checkbox, Form } from "antd";
import { BankLogo, defaultBankIcon, LogoUpload } from "@/shared/ui";
import { RefListPage, type RefTexts } from "./RefListPage";
import { selectBankUsage, selectBanks, useAppSelector, type RefItem } from "@/entities/cashbacks";

const TEXTS: RefTexts = {
  title: "Банки",
  addTitle: "Добавить банк",
  editTitle: "Изменить банк",
  placeholder: "Например, Райффайзен",
  emptyText: "Пока нет банков",
};

/** Поле логотипа показывает фирменный значок банка, пока не загружена своя картинка. */
function LogoField() {
  const name = Form.useWatch<string>("name");
  const iconOff = Form.useWatch<boolean>("iconOff");
  const form = Form.useFormInstance<RefItem>();
  return (
    <>
      <Form.Item name="logo" label="Логотип">
        <LogoUpload
          icon={defaultBankIcon(name)}
          iconOff={iconOff}
          onIconOffChange={(value) => {
            form.setFieldValue("iconOff", value);
          }}
        />
      </Form.Item>
      {/* Признак «значок убран» хранится вместе с банком */}
      <Form.Item name="iconOff" hidden valuePropName="checked">
        <Checkbox />
      </Form.Item>
    </>
  );
}

export function BanksPage() {
  return (
    <RefListPage
      items={useAppSelector(selectBanks)}
      usage={useAppSelector(selectBankUsage)}
      texts={TEXTS}
      inUseText={(name) => `У банка «${name}» есть кешбеки. Сначала удалите их`}
      renderLeading={(item) => (
        <BankLogo name={item.name} logo={item.logo} iconOff={item.iconOff} />
      )}
    >
      <LogoField />
    </RefListPage>
  );
}
