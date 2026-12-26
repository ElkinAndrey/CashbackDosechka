import { App as AntApp, ConfigProvider } from "antd";
import ruRu from "antd/locale/ru_RU";
import { RouterProvider } from "react-router/dom";
import { router } from "@/router";
import { themeConfig } from "@/theme";

export default function App() {
  return (
    <ConfigProvider locale={ruRu} theme={themeConfig}>
      <AntApp>
        <RouterProvider router={router} onError={console.error} />
      </AntApp>
    </ConfigProvider>
  );
}
