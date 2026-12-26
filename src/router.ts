import {
  // Адреса вида /#/banks: сайт работает с любой статической папки, без сервера, который отдаёт index.html на все пути
  createHashRouter,
  replace,
  type ActionFunctionArgs,
  type MiddlewareFunction,
} from "react-router";
import { AppFallback } from "@/components/AppFallback";
import { AppLayout, WELCOME_PATH } from "@/components/AppLayout";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import {
  completeOnboarding,
  isOnboarded,
  loadCashbacks,
  loadRefs,
  removeCashback,
  removeRef,
  renameRef,
  resetDatabase,
  saveCashback,
  saveRef,
} from "@/lib/db";
import { BanksPage } from "@/pages/BanksPage";
import { CategoriesPage } from "@/pages/CategoriesPage";
import { CashbackListPage } from "@/pages/CashbackListPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { WelcomePage } from "@/pages/WelcomePage";
import type { CashbackListData, MutationResult, RefItem, RefStore } from "@/types";

async function cashbackListLoader(): Promise<CashbackListData> {
  const [cashbacks, banks, categories] = await Promise.all([
    loadCashbacks(),
    loadRefs("banks"),
    loadRefs("categories"),
  ]);
  return {
    cashbacks,
    bankNames: banks.map((bank) => bank.name),
    categoryNames: categories.map((category) => category.name),
    bankLogos: Object.fromEntries(banks.map((bank) => [bank.name, bank.logo])),
  };
}

/** Текстовое поле формы: всё, что не строка (например, файл), считается пустым. */
function readText(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

async function cashbackAction({ request }: ActionFunctionArgs): Promise<MutationResult> {
  const form = await request.formData();
  if (readText(form, "intent") === "delete") {
    await removeCashback(readText(form, "id"));
    return {};
  }
  await saveCashback({
    id: readText(form, "id") || crypto.randomUUID(),
    bank: readText(form, "bank"),
    category: readText(form, "category"),
    percent: Number(readText(form, "percent")),
  });
  return {};
}

const refLoader = (store: RefStore) => (): Promise<RefItem[]> => loadRefs(store);

const refAction =
  (store: RefStore) =>
  async ({ request }: ActionFunctionArgs): Promise<MutationResult> => {
    const form = await request.formData();
    const name = readText(form, "name");
    if (readText(form, "intent") === "delete") {
      await removeRef(store, name);
      return {};
    }
    const original = readText(form, "original");
    if (original !== name) {
      await renameRef(store, original, name);
    }
    const logo = form.get("logo");
    const item: RefItem = { name };
    if (logo instanceof Blob) item.logo = logo;
    if (readText(form, "iconOff") === "true") item.iconOff = true;
    await saveRef(store, item);
    return { created: original === "" };
  };

// Экран первого запуска всегда заменяет запись в истории: иначе «назад» возвращает на него, а он — вперёд
async function welcomeLoader(): Promise<null | Response> {
  return (await isOnboarded()) ? replace("/") : null;
}

async function welcomeAction({ request }: ActionFunctionArgs): Promise<Response> {
  const form = await request.formData();
  await completeOnboarding(readText(form, "sample") === "true");
  return replace("/");
}

/** Пропускает в разделы приложения только после экрана первого запуска. */
const requireOnboarded: MiddlewareFunction = async () => {
  if (!(await isOnboarded())) throw replace(WELCOME_PATH);
};

async function settingsAction(): Promise<Response> {
  await resetDatabase();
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
            loader: cashbackListLoader,
            action: cashbackAction,
          },
          {
            path: "/banks",
            Component: BanksPage,
            loader: refLoader("banks"),
            action: refAction("banks"),
          },
          {
            path: "/categories",
            Component: CategoriesPage,
            loader: refLoader("categories"),
            action: refAction("categories"),
          },
          { path: "/settings", Component: SettingsPage, action: settingsAction },
          {
            path: "*",
            Component: NotFoundPage,
          },
        ],
      },
    ],
  },
]);
