import { CategoryTile } from "@/components/CategoryTile";
import { RefListPage, type RefTexts } from "@/pages/RefListPage";
import { selectCategories, selectCategoryUsage, useAppSelector } from "@/store/store";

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
      items={useAppSelector(selectCategories)}
      usage={useAppSelector(selectCategoryUsage)}
      texts={TEXTS}
      inUseText={(name) => `В категории «${name}» есть кешбеки. Сначала удалите их`}
      renderLeading={(item) => <CategoryTile name={item.name} />}
    />
  );
}
