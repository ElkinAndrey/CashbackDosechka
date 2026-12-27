import { deleteDB, openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Cashback } from "../model/cashback";
import type { RefItem, RefStore } from "../model/ref";
import { SAMPLE_BANKS, SAMPLE_CASHBACKS, SAMPLE_CATEGORIES } from "./sampleData";

const DB_NAME = "cashback-dosechka";

/** Отметка о том, что экран первого запуска пройден. */
const ONBOARDED = "onboarded";

interface CashbackDB extends DBSchema {
  cashbacks: {
    key: string;
    value: Cashback;
  };
  banks: {
    key: string;
    value: RefItem;
  };
  categories: {
    key: string;
    value: RefItem;
  };
  flags: {
    key: typeof ONBOARDED;
    value: { key: typeof ONBOARDED; value: boolean };
  };
}

let dbPromise: Promise<IDBPDatabase<CashbackDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<CashbackDB>(DB_NAME, 3, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore("cashbacks", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("banks")) {
          db.createObjectStore("banks", { keyPath: "name" });
        }
        if (!db.objectStoreNames.contains("categories")) {
          db.createObjectStore("categories", { keyPath: "name" });
        }
        const flags = db.createObjectStore("flags", { keyPath: "key" });
        // В старых версиях экрана выбора не было, банки и категории заполнялись сами: такие базы уже настроены
        if (oldVersion > 0) {
          void flags.put({ key: ONBOARDED, value: true });
        }
      },
      // Иначе сброс или обновление базы в другой вкладке висит, пока эту вкладку не закроют
      blocking() {
        void dbPromise?.then((db) => {
          db.close();
        });
        dbPromise = null;
      },
    });
  }
  return dbPromise;
}

export async function loadCashbacks(): Promise<Cashback[]> {
  const db = await getDb();
  return db.getAll("cashbacks");
}

export async function saveCashback(cashback: Cashback): Promise<void> {
  const db = await getDb();
  await db.put("cashbacks", cashback);
}

export async function removeCashback(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("cashbacks", id);
}

export async function loadRefs(store: RefStore): Promise<RefItem[]> {
  const db = await getDb();
  return db.getAll(store);
}

export async function saveRef(store: RefStore, item: RefItem): Promise<void> {
  const db = await getDb();
  await db.put(store, item);
}

/** Возвращает переименованный элемент. */
export async function renameRef(
  store: RefStore,
  oldName: string,
  newName: string,
): Promise<RefItem> {
  const db = await getDb();
  const item = { ...(await db.get(store, oldName)), name: newName };
  await db.put(store, item);
  await db.delete(store, oldName);
  const field = store === "banks" ? "bank" : "category";
  for (const cashback of await db.getAll("cashbacks")) {
    if (cashback[field] === oldName) {
      await db.put("cashbacks", { ...cashback, [field]: newName });
    }
  }
  return item;
}

export async function removeRef(store: RefStore, name: string): Promise<void> {
  const db = await getDb();
  await db.delete(store, name);
}

export async function isOnboarded(): Promise<boolean> {
  const db = await getDb();
  return (await db.get("flags", ONBOARDED))?.value === true;
}

interface OnboardingData {
  banks: RefItem[];
  categories: RefItem[];
  cashbacks: Cashback[];
}

/** Завершает первый запуск: запоминает выбор и по желанию заполняет данные для примера. Отдаёт записанное. */
export async function completeOnboarding(withSample: boolean): Promise<OnboardingData> {
  const db = await getDb();
  const tx = db.transaction(["banks", "categories", "cashbacks", "flags"], "readwrite");
  const cashbacks = SAMPLE_CASHBACKS.map((cashback) => ({ ...cashback, id: crypto.randomUUID() }));
  const data: OnboardingData = withSample
    ? {
        banks: SAMPLE_BANKS.map((name) => ({ name })),
        categories: SAMPLE_CATEGORIES.map((name) => ({ name })),
        cashbacks,
      }
    : { banks: [], categories: [], cashbacks: [] };
  if (withSample) {
    await Promise.all([
      ...data.banks.map((bank) => tx.objectStore("banks").put(bank)),
      ...data.categories.map((category) => tx.objectStore("categories").put(category)),
      ...cashbacks.map((cashback) => tx.objectStore("cashbacks").put(cashback)),
    ]);
  }
  await tx.objectStore("flags").put({ key: ONBOARDED, value: true });
  await tx.done;
  return data;
}

/** Удаляет базу целиком: следующее обращение создаёт её заново, и снова показывается экран первого запуска. */
export async function resetDatabase(): Promise<void> {
  (await dbPromise)?.close();
  dbPromise = null;
  await deleteDB(DB_NAME);
}
