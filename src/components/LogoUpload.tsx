import { App as AntApp, Button, Flex, Typography, Upload, theme, type UploadProps } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { LogoImage } from "@/components/BankLogo";

interface LogoUploadProps {
  id?: string;
  value?: Blob;
  onChange?: (logo: Blob | undefined) => void;
}

export function LogoUpload({ id, value, onChange }: LogoUploadProps) {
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
        ) : (
          <div>
            <PlusOutlined aria-hidden />
            <div style={{ marginTop: token.marginXS }}>Загрузить</div>
          </div>
        )}
      </Upload>
      <div>
        <Typography.Text type="secondary">
          {value ? "Нажмите, чтобы заменить картинку" : "Нажмите, чтобы выбрать картинку"}
        </Typography.Text>
        {value ? (
          <div>
            <Button
              type="link"
              danger
              size="small"
              style={{ height: "auto", padding: 0 }}
              onClick={() => {
                onChange?.(undefined);
              }}
            >
              Удалить картинку
            </Button>
          </div>
        ) : null}
      </div>
    </Flex>
  );
}
