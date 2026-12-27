import { createRoot } from "react-dom/client";
import { App as AntApp, ConfigProvider } from "antd";
import ruRu from "antd/locale/ru_RU";
import { RouterProvider } from "react-router/dom";
import { Provider } from "react-redux";
import "@fontsource-variable/golos-text";
import "./styles/index.css";
import { router } from "./router";
import { store } from "./state";
import { themeConfig } from "@/shared/config";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root not found");
}

createRoot(rootElement).render(
  <Provider store={store}>
    <ConfigProvider locale={ruRu} theme={themeConfig}>
      <AntApp>
        <RouterProvider router={router} onError={console.error} />
      </AntApp>
    </ConfigProvider>
  </Provider>,
);

// Через file:// service worker не зарегистрировать, а в dev он подменял бы страницу сохранённой копией
if (import.meta.env.PROD && window.location.protocol.startsWith("http")) {
  window.navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(console.error);
}
