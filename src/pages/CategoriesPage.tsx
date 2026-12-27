import { useLoaderData } from "react-router";
import { CategoryTile } from "@/components/CategoryTile";
import { RefListPage, type RefTexts } from "@/pages/RefListPage";
import type { RefListData } from "@/types";

const TEXTS: RefTexts = {
  title: "Категории",
  addTitle: "Добавить категорию",
  editTitle: "Изменить категорию",
  placeholder: "Например, Спорттовары",
  emptyText: "Пока нет категорий",
};

export function CategoriesPage() {
  return (
    <RefListPage
      {...useLoaderData<RefListData>()}
      texts={TEXTS}
      inUseText={(name) => `В категории «${name}» есть кешбеки. Сначала удалите их`}
      renderLeading={(item) => <CategoryTile name={item.name} />}
    />
  );
}
