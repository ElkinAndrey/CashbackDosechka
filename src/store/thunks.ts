import { createAsyncThunk } from "@reduxjs/toolkit";
import * as db from "@/lib/db";
import type { RootState } from "@/store/store";
import type { Cashback, RefItem, RefStore } from "@/types";

type LoadedData = {
  cashbacks: Cashback[];
  banks: RefItem[];
  categories: RefItem[];
  onboarded: boolean;
};

/** Читает базу, пока она не прочитана: дальше хранилище обновляют сами изменения. */
export const loadData = createAsyncThunk<LoadedData, undefined, { state: RootState }>(
  "data/load",
  async () => {
    const [cashbacks, banks, categories, onboarded] = await Promise.all([
      db.loadCashbacks(),
      db.loadRefs("banks"),
      db.loadRefs("categories"),
      db.isOnboarded(),
    ]);
    return { cashbacks, banks, categories, onboarded };
  },
  { condition: (_, { getState }) => !getState().data.loaded },
);

export const saveCashback = createAsyncThunk("cashbacks/save", async (cashback: Cashback) => {
  await db.saveCashback(cashback);
  return cashback;
});

export const removeCashback = createAsyncThunk("cashbacks/remove", async (id: string) => {
  await db.removeCashback(id);
  return id;
});

export const saveRef = createAsyncThunk(
  "refs/save",
  async ({ store, item }: { store: RefStore; item: RefItem }) => {
    await db.saveRef(store, item);
    return { store, item };
  },
);

/** `item` — переименованный элемент базы, `oldName` — его прошлое название. */
export const renameRef = createAsyncThunk(
  "refs/rename",
  async ({ store, oldName, newName }: { store: RefStore; oldName: string; newName: string }) => ({
    store,
    oldName,
    item: await db.renameRef(store, oldName, newName),
  }),
);

export const removeRef = createAsyncThunk(
  "refs/remove",
  async ({ store, name }: { store: RefStore; name: string }) => {
    await db.removeRef(store, name);
    return { store, name };
  },
);

export const completeOnboarding = createAsyncThunk(
  "onboarding/complete",
  // Отдаёт записанное с теми id, под которыми оно лежит в базе
  async (withSample: boolean) => db.completeOnboarding(withSample),
);

export const resetDatabase = createAsyncThunk("data/reset", async () => {
  await db.resetDatabase();
});
