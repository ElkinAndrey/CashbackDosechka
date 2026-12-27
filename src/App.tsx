import { App as AntApp, ConfigProvider } from "antd";
import ruRu from "antd/locale/ru_RU";
import { RouterProvider } from "react-router/dom";
import { Provider } from "react-redux";
import { router } from "@/router";
import { store } from "@/store/store";
import { themeConfig } from "@/theme";

export default function App() {
  return (
    <Provider store={store}>
      <ConfigProvider locale={ruRu} theme={themeConfig}>
        <AntApp>
          <RouterProvider router={router} onError={console.error} />
        </AntApp>
      </ConfigProvider>
    </Provider>
  );
}
