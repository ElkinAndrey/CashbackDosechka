import { createEntityAdapter, createSlice, type EntityState } from "@reduxjs/toolkit";
import type { Cashback, RefItem } from "@/types";
import {
  completeOnboarding,
  loadData,
  removeCashback,
  removeRef,
  renameRef,
  resetDatabase,
  saveCashback,
  saveRef,
} from "@/store/thunks";

const cashbackAdapter = createEntityAdapter<Cashback>();
const bankAdapter = createEntityAdapter<RefItem, string>({ selectId: (item) => item.name });
const categoryAdapter = createEntityAdapter<RefItem, string>({ selectId: (item) => item.name });

const refAdapters = { banks: bankAdapter, categories: categoryAdapter };

export interface DataState {
  cashbacks: EntityState<Cashback, string>;
  banks: EntityState<RefItem, string>;
  categories: EntityState<RefItem, string>;
  onboarded: boolean;
  /** База прочитана: данные в хранилище можно показывать. */
  loaded: boolean;
}

const initialState: DataState = {
  cashbacks: cashbackAdapter.getInitialState(),
  banks: bankAdapter.getInitialState(),
  categories: categoryAdapter.getInitialState(),
  onboarded: false,
  loaded: false,
};

export const dataSlice = createSlice({
  name: "data",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadData.fulfilled, (state, { payload }) => {
        cashbackAdapter.setAll(state.cashbacks, payload.cashbacks);
        bankAdapter.setAll(state.banks, payload.banks);
        categoryAdapter.setAll(state.categories, payload.categories);
        state.onboarded = payload.onboarded;
        state.loaded = true;
      })
      .addCase(saveCashback.fulfilled, (state, { payload }) => {
        cashbackAdapter.upsertOne(state.cashbacks, payload);
      })
      .addCase(removeCashback.fulfilled, (state, { payload }) => {
        cashbackAdapter.removeOne(state.cashbacks, payload);
      })
      .addCase(saveRef.fulfilled, (state, { payload: { store, item } }) => {
        refAdapters[store].upsertOne(state[store], item);
      })
      .addCase(renameRef.fulfilled, (state, { payload: { store, oldName, item } }) => {
        const adapter = refAdapters[store];
        adapter.upsertOne(state[store], item);
        adapter.removeOne(state[store], oldName);
        // Название банка или категории — ключ, на который ссылаются кешбеки
        const field = store === "banks" ? "bank" : "category";
        for (const id of state.cashbacks.ids) {
          const cashback = state.cashbacks.entities[id];
          if (cashback[field] === oldName) {
            cashbackAdapter.updateOne(state.cashbacks, { id, changes: { [field]: item.name } });
          }
        }
      })
      .addCase(removeRef.fulfilled, (state, { payload: { store, name } }) => {
        refAdapters[store].removeOne(state[store], name);
      })
      .addCase(completeOnboarding.fulfilled, (state, { payload }) => {
        bankAdapter.addMany(state.banks, payload.banks);
        categoryAdapter.addMany(state.categories, payload.categories);
        cashbackAdapter.addMany(state.cashbacks, payload.cashbacks);
        state.onboarded = true;
      })
      .addCase(resetDatabase.fulfilled, () => initialState);
  },
});
