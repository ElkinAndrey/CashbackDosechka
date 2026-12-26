import { useEffect, useMemo, useState } from "react";
import { App as AntApp, Button, Tag, Typography } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useFetcher, useLoaderData } from "react-router";
import { AddButton } from "@/components/AddButton";
import { BankLogo } from "@/components/BankLogo";
import { Board } from "@/components/Board";
import { CashbackForm, type CashbackFormValues } from "@/components/CashbackForm";
import { EmptyState } from "@/components/EmptyState";
import { PageContent, PageHeader } from "@/components/PageHeader";
import { RowActions } from "@/components/RowActions";
import { toFormData } from "@/lib/formData";
import type { Cashback, CashbackListData, MutationResult } from "@/types";
import styles from "./CashbackListPage.module.css";

/** `null` вместо записи — форма нового кешбека; `undefined` — форма закрыта. */
type Draft = { cashback: Cashback | null } | undefined;

interface CashbackRowProps {
  cashback: Cashback;
  logo?: Blob;
  deleting: boolean;
  onEdit: (cashback: Cashback) => void;
  onDelete: (id: string) => void;
}

function CashbackRow({ cashback, logo, deleting, onEdit, onDelete }: CashbackRowProps) {
  return (
    <li className={deleting ? `${styles.card} ${styles.dimmed}` : styles.card}>
      <RowActions
        confirmTitle="Удалить кешбек?"
        confirmDescription={`«${cashback.bank}» — ${cashback.category}`}
        deleting={deleting}
        onEdit={() => {
          onEdit(cashback);
        }}
        onDelete={() => {
          onDelete(cashback.id);
        }}
      />
      <div className={styles.logo}>
        <BankLogo name={cashback.bank} logo={logo} />
      </div>
      <div className={styles.figure}>
        <Typography.Text className={styles.percent}>
          {cashback.percent}
          <span className={styles.percentSign}>%</span>
        </Typography.Text>
        <Tag className={styles.category}>{cashback.category}</Tag>
      </div>
    </li>
  );
}

export function CashbackListPage() {
  const { message } = AntApp.useApp();
  const { cashbacks, bankNames, categoryNames, bankLogos } = useLoaderData<CashbackListData>();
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
    if (deleteFetcher.data) void message.success("Кешбек удалён");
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
                logo={bankLogos[cashback.bank]}
                deleting={deletingId === cashback.id}
                onEdit={(item) => {
                  setDraft({ cashback: item });
                }}
                onDelete={(id) => {
                  void deleteFetcher.submit(toFormData({ intent: "delete", id }), {
                    method: "post",
                  });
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
      />
    </>
  );
}
