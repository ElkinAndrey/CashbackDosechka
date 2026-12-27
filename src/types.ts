export interface Cashback {
  id: string;
  bank: string;
  category: string;
  percent: number;
}

/** Данные для примера: их предлагает экран первого запуска. */
export const SAMPLE_BANKS = ["Т-Банк", "ВТБ", "Альфа-Банк", "СберБанк"] as const;

export const SAMPLE_CATEGORIES = [
  "Все",
  "Заправки",
  "Кафе и рестораны",
  "Красота и здоровье",
  "Продукты",
  "Путешествия",
  "Развлечения",
  "Транспорт",
  "Электроника",
] as const;

/** `id` выдаётся при записи в базу. */
export const SAMPLE_CASHBACKS: Omit<Cashback, "id">[] = [
  { bank: "Т-Банк", category: "Все", percent: 1 },
];

export type RefStore = "banks" | "categories";

export interface RefItem {
  name: string;
  logo?: Blob;
  /** Пользователь убрал фирменный значок, который подставляется по названию. */
  iconOff?: boolean;
}

/** Данные страницы кешбеков, которые отдаёт её loader. */
export interface CashbackListData {
  cashbacks: Cashback[];
  banks: RefItem[];
  categoryNames: string[];
}

/** Данные страниц банков и категорий, которые отдаёт их loader. */
export interface RefListData {
  items: RefItem[];
  /** Число кешбеков у каждого банка или категории. */
  usage: Record<string, number>;
}

/** Наличие результата — сигнал странице, что action завершился успешно. */
export interface MutationResult {
  created?: boolean;
}
