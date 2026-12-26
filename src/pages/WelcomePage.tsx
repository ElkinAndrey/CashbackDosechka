import { Button, Flex, Result, theme } from "antd";
import { Form, useNavigation } from "react-router";
import { BrandMark } from "@/components/BrandMark";
import { CONTENT_WIDTH, PageContent, PageHeader } from "@/components/PageHeader";
import { useViewport } from "@/lib/useViewport";
import { px } from "@/theme";

export function WelcomePage() {
  const { token } = theme.useToken();
  const { isWide } = useViewport();
  const buttonSize = isWide ? "medium" : "large";
  const navigation = useNavigation();
  // Нажатая кнопка, пока идёт запись и загрузка следующей страницы
  const choosing = navigation.state === "idle" ? undefined : navigation.formData?.get("sample");

  return (
    <>
      <PageHeader title="Начало работы" />
      <PageContent>
        <Result
          status="info"
          icon={<BrandMark size={token.controlHeight * 3} />}
          styles={{
            icon: { display: "flex", justifyContent: "center" },
            // На телефоне поля задаёт страница: иначе кнопкам не хватает ширины
            root: {
              maxWidth: px(CONTENT_WIDTH),
              marginInline: "auto",
              paddingInline: isWide ? undefined : 0,
            },
          }}
          title="Добро пожаловать!"
          subTitle="Добавим банки, категории и кешбеки для примера? Их можно изменить или удалить в любой момент"
          extra={
            <Form method="post">
              <Flex
                vertical={!isWide}
                justify="center"
                gap="small"
                align={isWide ? "center" : "stretch"}
              >
                <Button
                  type="primary"
                  size={buttonSize}
                  htmlType="submit"
                  name="sample"
                  value="true"
                  loading={choosing === "true"}
                  disabled={choosing === "false"}
                >
                  Заполнить данные для примера
                </Button>
                <Button
                  size={buttonSize}
                  htmlType="submit"
                  name="sample"
                  value="false"
                  loading={choosing === "false"}
                  disabled={choosing === "true"}
                >
                  Ничего не заполнять
                </Button>
              </Flex>
            </Form>
          }
        />
      </PageContent>
    </>
  );
}
