import type { Cashback } from "../model/cashback";

/** Данные для примера: их предлагает экран первого запуска. */
export const SAMPLE_BANKS = ["Т-Банк", "ВТБ", "Альфа-банк", "СберБанк"] as const;

export const SAMPLE_CATEGORIES = [
  "Все",
  "Супермаркеты",
  "Ремонт и мебель",
  "Цветы",
  "Такси",
  "АЗС",
  "Спортивные товары",
  "Красота",
  "Фастфуд",
  "Аптеки",
  "Транспорт",
  "Техника",
] as const;

/** `id` выдаётся при записи в базу. */
export const SAMPLE_CASHBACKS: Omit<Cashback, "id">[] = [
  { bank: "Т-Банк", category: "Все", percent: 1 },
];
