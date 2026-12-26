import { Button, Result } from "antd";
import { useLocation, useNavigate } from "react-router";
import { PageContent, PageHeader } from "@/components/PageHeader";

export function RouteErrorBoundary() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      <PageHeader title="Ошибка" />
      <PageContent>
        <Result
          status="error"
          title="Что-то пошло не так"
          subTitle="Не удалось прочитать или сохранить данные. Попробуйте ещё раз или перезагрузить страницу"
          extra={
            <Button
              type="primary"
              onClick={() => {
                // Повторный переход по тому же адресу: граница ошибок react-router сбрасывается только при смене адреса, а не через useRevalidator
                void navigate(
                  { pathname: location.pathname, search: location.search, hash: location.hash },
                  { replace: true },
                );
              }}
            >
              Повторить
            </Button>
          }
        />
      </PageContent>
    </>
  );
}
