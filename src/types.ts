export interface Cashback {
  id: string;
  bank: string;
  category: string;
  percent: number;
}

export const DEFAULT_BANKS = ["Т-Банк", "ВТБ", "СберБанк", "Альфа-Банк"] as const;

export const DEFAULT_CATEGORIES = [
  "Продукты",
  "Транспорт",
  "Кафе и рестораны",
  "Развлечения",
  "Путешествия",
  "Заправки",
  "Красота и здоровье",
  "Электроника",
  "Другое",
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  "Продукты": "green",
  "Транспорт": "blue",
  "Кафе и рестораны": "orange",
  "Развлечения": "purple",
  "Путешествия": "geekblue",
  "Заправки": "volcano",
  "Красота и здоровье": "magenta",
  "Электроника": "cyan",
  "Другое": "default",
};

export type RefStore = "banks" | "categories";

export interface RefItem {
  name: string;
  logo?: Blob;
}

/** Данные страницы кешбеков, которые отдаёт её loader. */
export interface CashbackListData {
  cashbacks: Cashback[];
  bankNames: string[];
  categoryNames: string[];
  bankLogos: Record<string, Blob | undefined>;
}

/** Наличие результата — сигнал странице, что action завершился успешно. */
export interface MutationResult {
  created?: boolean;
}
