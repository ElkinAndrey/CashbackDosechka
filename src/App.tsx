import { App as AntApp, ConfigProvider } from "antd";
import { RouterProvider, createBrowserRouter } from "react-router";
import ruRu from "antd/locale/ru_RU";
import { AppLayout } from "@/components/AppLayout";
import { CashbackListPage } from "@/pages/CashbackListPage";
import { RefListPage } from "@/pages/RefListPage";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <CashbackListPage /> },
      { path: "/banks", element: <RefListPage store="banks" /> },
      { path: "/categories", element: <RefListPage store="categories" /> },
    ],
  },
]);

export default function App() {
  return (
    <ConfigProvider locale={ruRu}>
      <AntApp>
        <RouterProvider router={router} />
      </AntApp>
    </ConfigProvider>
  );
}
