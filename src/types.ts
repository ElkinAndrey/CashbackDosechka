export interface Cashback {
  id: string;
  bank: string;
  category: string;
  percent: number;
}

export const BANKS = ["Т-Банк", "ВТБ", "СберБанк", "Альфа-Банк"] as const;

export const CATEGORIES = [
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
