import {
  createEntityAdapter,
  createSelector,
  createSlice,
  type EntityState,
} from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import { removeCashback, saveCashback, type Cashback } from "./cashback";
import { completeOnboarding, loadData, resetDatabase } from "./onboarding";
import { removeRef, renameRef, saveRef, type RefItem } from "./ref";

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

export const dataReducer = dataSlice.reducer;

/** Селектор читает только свою ветку состояния, чтобы не зависеть от хранилища слоя app. */
export const useAppSelector = useSelector.withTypes<{ data: DataState }>();

const selectData = (state: { data: DataState }) => state.data;

/** Кешбеки по возрастанию процента, при равном проценте — по банку, затем по категории. */
export const selectSortedCashbacks = createSelector([selectData], ({ cashbacks }) =>
  cashbacks.ids
    .map((id) => cashbacks.entities[id])
    .sort(
      (a, b) => a.percent - b.percent || byName(a.bank, b.bank) || byName(a.category, b.category),
    ),
);

const byName = (a: string, b: string) => a.localeCompare(b, "ru");

export const selectBankNames = createSelector([selectData], (data) =>
  [...data.banks.ids].sort(byName),
);

export const selectCategoryNames = createSelector([selectData], (data) =>
  [...data.categories.ids].sort(byName),
);

const toItems = (state: EntityState<RefItem, string>): RefItem[] =>
  state.ids.map((id) => state.entities[id]).sort((a, b) => byName(a.name, b.name));

export const selectBanks = createSelector([selectData], (data) => toItems(data.banks));
export const selectCategories = createSelector([selectData], (data) => toItems(data.categories));

/** Число кешбеков у каждого банка или категории. */
const createUsageSelector = (field: "bank" | "category") =>
  createSelector([selectData], (data) => {
    const usage: Record<string, number> = {};
    for (const id of data.cashbacks.ids) {
      const name = data.cashbacks.entities[id][field];
      usage[name] = (usage[name] ?? 0) + 1;
    }
    return usage;
  });

export const selectBankUsage = createUsageSelector("bank");
export const selectCategoryUsage = createUsageSelector("category");
