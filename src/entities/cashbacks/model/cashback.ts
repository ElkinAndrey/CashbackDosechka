import { createAsyncThunk } from "@reduxjs/toolkit";
import { saveCashback as writeCashback, removeCashback as deleteCashback } from "../api/db";

export interface Cashback {
  id: string;
  bank: string;
  category: string;
  percent: number;
}

export const saveCashback = createAsyncThunk("cashbacks/save", async (cashback: Cashback) => {
  await writeCashback(cashback);
  return cashback;
});

export const removeCashback = createAsyncThunk("cashbacks/remove", async (id: string) => {
  await deleteCashback(id);
  return id;
});
