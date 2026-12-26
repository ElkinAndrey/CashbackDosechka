import { App as AntApp, Button, Flex, Typography, Upload, theme, type UploadProps } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { LogoImage, LogoImg } from "@/components/BankLogo";

interface LogoUploadProps {
  id?: string;
  value?: Blob;
  /** Фирменный значок по названию банка: показывается, пока нет своей картинки. */
  icon?: string;
  /** Пользователь убрал фирменный значок. */
  iconOff?: boolean;
  onChange?: (logo: Blob | undefined) => void;
  onIconOffChange?: (iconOff: boolean) => void;
}

function LinkButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <Button type="link" size="small" style={{ height: "auto", padding: 0 }} onClick={onClick}>
      {children}
    </Button>
  );
}

export function LogoUpload({
  id,
  value,
  icon,
  iconOff,
  onChange,
  onIconOffChange,
}: LogoUploadProps) {
  const { message } = AntApp.useApp();
  const { token } = theme.useToken();

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!file.type.startsWith("image/")) {
      void message.warning("Можно загрузить только изображение");
      return Upload.LIST_IGNORE;
    }
    // Файл никуда не отправляется: он сразу становится значением поля
    onChange?.(file);
    return false;
  };

  const shownIcon = iconOff ? undefined : icon;
  const showIcon = shownIcon !== undefined;

  return (
    <Flex align="center" gap="middle">
      <Upload
        id={id}
        accept="image/*"
        listType="picture-card"
        showUploadList={false}
        maxCount={1}
        beforeUpload={beforeUpload}
      >
        {value ? (
          <LogoImage logo={value} alt="Заменить логотип" />
        ) : shownIcon ? (
          <LogoImg src={shownIcon} alt="" />
        ) : (
          <div>
            <PlusOutlined aria-hidden />
            <div style={{ marginTop: token.marginXS }}>Загрузить</div>
          </div>
        )}
      </Upload>
      <div>
        <Typography.Text type="secondary">
          {value
            ? "Нажмите, чтобы заменить картинку"
            : showIcon
              ? "Фирменный значок банка. Нажмите, чтобы загрузить свою картинку"
              : "Нажмите, чтобы выбрать картинку"}
        </Typography.Text>
        {value ? (
          <div>
            <LinkButton
              onClick={() => {
                onChange?.(undefined);
              }}
            >
              Удалить картинку
            </LinkButton>
          </div>
        ) : showIcon ? (
          <div>
            <LinkButton
              onClick={() => {
                onIconOffChange?.(true);
              }}
            >
              Убрать значок
            </LinkButton>
          </div>
        ) : null}
      </div>
    </Flex>
  );
}
