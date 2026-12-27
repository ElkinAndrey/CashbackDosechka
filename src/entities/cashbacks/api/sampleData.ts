import type { Cashback } from "../model/cashback";

/** Данные для примера: их предлагает экран первого запуска. */
export const SAMPLE_BANKS = ["Т-Банк", "ВТБ", "Альфа-банк", "СберБанк"] as const;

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
