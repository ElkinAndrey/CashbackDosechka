import { Button, Result } from "antd";
import { useNavigate } from "react-router";
import { PageContent, PageHeader } from "@/components/PageHeader";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader />
      <PageContent>
        <Result
          status="404"
          title="Страница не найдена"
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
