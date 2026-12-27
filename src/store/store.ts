import { configureStore, createSelector, type EntityState } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import type { RefItem } from "@/types";
import { dataSlice } from "@/store/dataSlice";

export const store = configureStore({
  reducer: { data: dataSlice.reducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

const selectData = (state: RootState) => state.data;

/** Кешбеки по убыванию процента. */
export const selectSortedCashbacks = createSelector([selectData], ({ cashbacks }) =>
  cashbacks.ids.map((id) => cashbacks.entities[id]).sort((a, b) => b.percent - a.percent),
);

export const selectBankNames = createSelector([selectData], (data) => data.banks.ids);
export const selectCategoryNames = createSelector([selectData], (data) => data.categories.ids);

const toItems = (state: EntityState<RefItem, string>): RefItem[] =>
  state.ids.map((id) => state.entities[id]);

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
