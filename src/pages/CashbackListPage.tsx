import { useEffect, useMemo, useState } from "react";
import { App as AntApp, Button, Typography } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useFetcher, useLoaderData } from "react-router";
import { AddButton } from "@/components/AddButton";
import { BankLogo } from "@/components/BankLogo";
import { Board, BoardCard } from "@/components/Board";
import { CashbackForm, type CashbackFormValues } from "@/components/CashbackForm";
import { EmptyState } from "@/components/EmptyState";
import { PageContent, PageHeader } from "@/components/PageHeader";
import { toFormData } from "@/lib/formData";
import type { Cashback, CashbackListData, MutationResult, RefItem } from "@/types";
import styles from "./CashbackListPage.module.css";

/** `null` вместо записи — форма нового кешбека; `undefined` — форма закрыта. */
type Draft = { cashback: Cashback | null } | undefined;

interface CashbackRowProps {
  cashback: Cashback;
  bank?: RefItem;
  deleting: boolean;
  onEdit: (cashback: Cashback) => void;
}

function CashbackRow({ cashback, bank, deleting, onEdit }: CashbackRowProps) {
  return (
    <BoardCard
      columns="auto minmax(0, 1fr)"
      areas='"logo figure"'
      label={`Изменить кешбек: ${cashback.bank}, ${cashback.category}`}
      dimmed={deleting}
      onClick={() => {
        onEdit(cashback);
      }}
    >
      <div className={styles.logo}>
        <BankLogo name={cashback.bank} logo={bank?.logo} iconOff={bank?.iconOff} />
      </div>
      <Typography.Text className={styles.figure}>
        {cashback.percent}% {cashback.category}
      </Typography.Text>
    </BoardCard>
  );
}

export function CashbackListPage() {
  const { message } = AntApp.useApp();
  const { cashbacks, banks, categoryNames } = useLoaderData<CashbackListData>();
  const bankNames = useMemo(() => banks.map((bank) => bank.name), [banks]);
  const saveFetcher = useFetcher<MutationResult>();
  const deleteFetcher = useFetcher<MutationResult>();
  const [draft, setDraft] = useState<Draft>();

  const sorted = useMemo(() => [...cashbacks].sort((a, b) => b.percent - a.percent), [cashbacks]);

  useEffect(() => {
    if (!saveFetcher.data) return;
    setDraft(undefined);
    void message.success("Кешбек сохранён");
  }, [saveFetcher.data, message]);

  useEffect(() => {
    if (!deleteFetcher.data) return;
    setDraft(undefined);
    void message.success("Кешбек удалён");
  }, [deleteFetcher.data, message]);

  const editingId = draft?.cashback?.id ?? null;
  const deletingId = deleteFetcher.state !== "idle" ? deleteFetcher.formData?.get("id") : null;

  const openForm = (cashback: Cashback | null) => {
    setDraft({ cashback });
  };

  return (
    <>
      <PageHeader
        title="Кешбеки"
        actions={
          <AddButton
            title="Добавить кешбек"
            onClick={() => {
              openForm(null);
            }}
          />
        }
      />
      <PageContent>
        {sorted.length > 0 ? (
          <Board>
            {sorted.map((cashback) => (
              <CashbackRow
                key={cashback.id}
                cashback={cashback}
                bank={banks.find((bank) => bank.name === cashback.bank)}
                deleting={deletingId === cashback.id}
                onEdit={(item) => {
                  setDraft({ cashback: item });
                }}
              />
            ))}
          </Board>
        ) : (
          <EmptyState
            text="Пока нет кешбеков"
            action={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  openForm(null);
                }}
              >
                Добавить
              </Button>
            }
          />
        )}
      </PageContent>
      <CashbackForm
        open={draft !== undefined}
        initial={draft?.cashback ?? null}
        saving={saveFetcher.state === "submitting"}
        banks={bankNames}
        categories={categoryNames}
        onCancel={() => {
          setDraft(undefined);
        }}
        onSubmit={(values: CashbackFormValues) => {
          void saveFetcher.submit(
            toFormData({
              intent: "save",
              id: editingId ?? "",
              bank: values.bank,
              category: values.category,
              percent: String(values.percent),
            }),
            { method: "post" },
          );
        }}
        onDelete={
          editingId
            ? () => {
                void deleteFetcher.submit(toFormData({ intent: "delete", id: editingId }), {
                  method: "post",
                });
              }
            : undefined
        }
        deleting={deleteFetcher.state !== "idle"}
        deleteDescription={
          draft?.cashback ? `«${draft.cashback.bank}» — ${draft.cashback.category}` : undefined
        }
      />
    </>
  );
}
