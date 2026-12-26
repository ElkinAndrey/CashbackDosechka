import { useLoaderData } from "react-router";
import { CategoryTile } from "@/components/CategoryTile";
import { RefListPage, type RefTexts } from "@/pages/RefListPage";
import type { RefItem } from "@/types";

const TEXTS: RefTexts = {
  title: "Категории",
  addTitle: "Добавить категорию",
  editTitle: "Изменить категорию",
  placeholder: "Например, Спорттовары",
  emptyText: "Пока нет категорий",
};

export function CategoriesPage() {
  const items = useLoaderData<RefItem[]>();
  return (
    <RefListPage
      items={items}
      texts={TEXTS}
      renderLeading={(item) => <CategoryTile name={item.name} />}
    />
  );
}
