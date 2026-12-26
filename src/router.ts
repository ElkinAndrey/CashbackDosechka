import { createBrowserRouter, type ActionFunctionArgs } from "react-router";
import { AppFallback } from "@/components/AppFallback";
import { AppLayout } from "@/components/AppLayout";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import {
  loadCashbacks,
  loadRefs,
  removeCashback,
  removeRef,
  renameRef,
  saveCashback,
  saveRef,
} from "@/lib/db";
import { BanksPage } from "@/pages/BanksPage";
import { CategoriesPage } from "@/pages/CategoriesPage";
import { CashbackListPage } from "@/pages/CashbackListPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { SettingsPage } from "@/pages/SettingsPage";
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
    await saveRef(store, logo instanceof Blob ? { name, logo } : { name });
    return { created: original === "" };
  };

export const router = createBrowserRouter([
  {
    Component: AppLayout,
    HydrateFallback: AppFallback,
    children: [
      {
        // Граница ошибок вложена в каркас, чтобы шапка и меню оставались на экране
        ErrorBoundary: RouteErrorBoundary,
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
          { path: "/settings", Component: SettingsPage },
          {
            path: "*",
            Component: NotFoundPage,
          },
        ],
      },
    ],
  },
]);
