import {
  // Адреса вида /#/banks: сайт работает с любой статической папки, без сервера, который отдаёт index.html на все пути
  createHashRouter,
  replace,
  type ActionFunctionArgs,
  type MiddlewareFunction,
} from "react-router";
import { AppFallback } from "./layouts/AppFallback";
import { AppLayout, WELCOME_PATH } from "./layouts/AppLayout";
import { RouteErrorBoundary } from "./layouts/RouteErrorBoundary";
import { BanksPage } from "@/pages/refs";
import { CategoriesPage } from "@/pages/refs";
import { CashbackListPage } from "@/pages/cashbacks";
import { HelpPage } from "@/pages/help";
import { NotFoundPage } from "@/pages/not-found";
import { SettingsPage } from "@/pages/settings";
import { WelcomePage } from "@/pages/welcome";
import { store } from "./state";
import {
  completeOnboarding,
  loadData,
  removeCashback,
  removeRef,
  renameRef,
  resetDatabase,
  saveCashback,
  saveRef,
} from "@/entities/cashbacks";
import type { RefItem, RefStore } from "@/entities/cashbacks";
import type { MutationResult } from "@/shared/lib";

const dispatch = store.dispatch;

/** Читает базу при первом открытии: дальше страницы берут данные из хранилища. */
async function dataLoader(): Promise<null> {
  await dispatch(loadData(undefined));
  return null;
}

/** Текстовое поле формы: всё, что не строка (например, файл), считается пустым. */
function readText(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

async function cashbackAction({ request }: ActionFunctionArgs): Promise<MutationResult> {
  const form = await request.formData();
  if (readText(form, "intent") === "delete") {
    await dispatch(removeCashback(readText(form, "id"))).unwrap();
    return {};
  }
  await dispatch(
    saveCashback({
      id: readText(form, "id") || crypto.randomUUID(),
      bank: readText(form, "bank"),
      category: readText(form, "category"),
      percent: Number(readText(form, "percent")),
    }),
  ).unwrap();
  return {};
}

const refAction =
  (store: RefStore) =>
  async ({ request }: ActionFunctionArgs): Promise<MutationResult> => {
    const form = await request.formData();
    const name = readText(form, "name");
    if (readText(form, "intent") === "delete") {
      await dispatch(removeRef({ store, name })).unwrap();
      return {};
    }
    const original = readText(form, "original");
    if (original !== name) {
      await dispatch(renameRef({ store, oldName: original, newName: name })).unwrap();
    }
    const logo = form.get("logo");
    const item: RefItem = { name };
    if (logo instanceof Blob) item.logo = logo;
    if (readText(form, "iconOff") === "true") item.iconOff = true;
    await dispatch(saveRef({ store, item })).unwrap();
    return { created: original === "" };
  };

// Экран первого запуска всегда заменяет запись в истории: иначе «назад» возвращает на него, а он — вперёд
async function welcomeLoader(): Promise<null | Response> {
  await dispatch(loadData(undefined));
  return store.getState().data.onboarded ? replace("/") : null;
}

async function welcomeAction({ request }: ActionFunctionArgs): Promise<Response> {
  const form = await request.formData();
  await dispatch(completeOnboarding(readText(form, "sample") === "true")).unwrap();
  return replace("/");
}

/** Пропускает в разделы приложения только после экрана первого запуска. */
const requireOnboarded: MiddlewareFunction = async () => {
  await dispatch(loadData(undefined));
  if (!store.getState().data.onboarded) throw replace(WELCOME_PATH);
};

async function settingsAction(): Promise<Response> {
  await dispatch(resetDatabase()).unwrap();
  return replace(WELCOME_PATH);
}

export const router = createHashRouter([
  {
    Component: AppLayout,
    HydrateFallback: AppFallback,
    children: [
      {
        path: WELCOME_PATH,
        Component: WelcomePage,
        loader: welcomeLoader,
        action: welcomeAction,
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        // Граница ошибок вложена в каркас, чтобы шапка и меню оставались на экране
        ErrorBoundary: RouteErrorBoundary,
        middleware: [requireOnboarded],
        children: [
          {
            path: "/",
            Component: CashbackListPage,
            loader: dataLoader,
            action: cashbackAction,
          },
          {
            path: "/banks",
            Component: BanksPage,
            loader: dataLoader,
            action: refAction("banks"),
          },
          {
            path: "/categories",
            Component: CategoriesPage,
            loader: dataLoader,
            action: refAction("categories"),
          },
          { path: "/settings", Component: SettingsPage, action: settingsAction },
          { path: "/help", Component: HelpPage },
          {
            path: "*",
            Component: NotFoundPage,
          },
        ],
      },
    ],
  },
]);
