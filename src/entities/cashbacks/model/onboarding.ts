import { createAsyncThunk } from "@reduxjs/toolkit";
import * as db from "../api/db";
import type { DataState } from "./data";

type LoadedData = Awaited<ReturnType<typeof readData>>;

const readData = async () => {
  const [cashbacks, banks, categories, onboarded] = await Promise.all([
    db.loadCashbacks(),
    db.loadRefs("banks"),
    db.loadRefs("categories"),
    db.isOnboarded(),
  ]);
  return { cashbacks, banks, categories, onboarded };
};

/** Читает базу, пока она не прочитана: дальше хранилище обновляют сами изменения. */
export const loadData = createAsyncThunk<LoadedData, undefined, { state: { data: DataState } }>(
  "data/load",
  readData,
  { condition: (_, { getState }) => !getState().data.loaded },
);

export const completeOnboarding = createAsyncThunk(
  "onboarding/complete",
  // Отдаёт записанное с теми id, под которыми оно лежит в базе
  async (withSample: boolean) => db.completeOnboarding(withSample),
);

export const resetDatabase = createAsyncThunk("data/reset", async () => {
  await db.resetDatabase();
});
