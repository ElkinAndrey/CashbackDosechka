import { createAsyncThunk } from "@reduxjs/toolkit";
import * as db from "../api/db";

export type RefStore = "banks" | "categories";

export interface RefItem {
  name: string;
  logo?: Blob;
  /** Пользователь убрал фирменный значок, который подставляется по названию. */
  iconOff?: boolean;
}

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
