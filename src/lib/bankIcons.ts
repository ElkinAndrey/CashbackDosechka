import alfaBank from "@/assets/bank-icons/alfa-bank.svg";
import sber from "@/assets/bank-icons/sber.svg";
import tBank from "@/assets/bank-icons/t-bank.svg";
import vtb from "@/assets/bank-icons/vtb.svg";

const BANK_ICONS: Record<string, string> = {
  "альфа-банк": alfaBank,
  "сбербанк": sber,
  "т-банк": tBank,
  "втб": vtb,
};

/** Фирменный значок банка, пока пользователь не загрузил свою картинку. */
export function defaultBankIcon(name?: string): string | undefined {
  return name === undefined ? undefined : BANK_ICONS[name.trim().toLowerCase()];
}
