import { useLoaderData } from "react-router";
import { RefListPage, type RefTexts } from "@/pages/RefListPage";
import type { RefItem } from "@/types";

const TEXTS: RefTexts = {
  addTitle: "Добавить категорию",
  editTitle: "Изменить категорию",
  placeholder: "Например, Спорттовары",
  emptyText: "Пока нет категорий — добавьте первую",
};

export function CategoriesPage() {
  const items = useLoaderData<RefItem[]>();
  return <RefListPage items={items} texts={TEXTS} />;
}
