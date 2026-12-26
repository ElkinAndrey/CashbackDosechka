import { Button, Result, theme } from "antd";
import { useNavigate } from "react-router";
import { BrandMark } from "@/components/BrandMark";
import { PageContent, PageHeader } from "@/components/PageHeader";

export function NotFoundPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  return (
    <>
      <PageHeader title="Страница не найдена" />
      <PageContent>
        <Result
          // Статусы 404/500/403 всегда рисуют встроенную иллюстрацию и игнорируют icon
          status="info"
          icon={<BrandMark size={token.controlHeight * 3} />}
          styles={{ icon: { display: "flex", justifyContent: "center" } }}
          title="404"
          subTitle="Такой страницы нет"
          extra={
            <Button
              type="primary"
              onClick={() => {
                void navigate("/");
              }}
            >
              На главную
            </Button>
          }
        />
      </PageContent>
    </>
  );
}
