import { useEffect, useMemo, useState, type ReactNode } from "react";
import { App as AntApp, Button, Typography, theme } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useFetcher } from "react-router";
import { AddButton } from "@/components/AddButton";
import { Board, BoardRow } from "@/components/Board";
import { EmptyState } from "@/components/EmptyState";
import { PageContent, PageHeader } from "@/components/PageHeader";
import { RefForm } from "@/components/RefForm";
import { RowActions } from "@/components/RowActions";
import { toFormData } from "@/lib/formData";
import type { MutationResult, RefItem } from "@/types";

export interface RefTexts {
  title: string;
  addTitle: string;
  editTitle: string;
  placeholder: string;
  emptyText: string;
}

interface RefListPageProps {
  items: RefItem[];
  texts: RefTexts;
  /** Начало строки списка, например логотип. */
  renderLeading?: (item: RefItem) => ReactNode;
  /** Дополнительные поля формы. */
  children?: ReactNode;
}

/** `null` вместо записи — форма нового элемента; `undefined` — форма закрыта. */
type Draft = { item: RefItem | null } | undefined;

interface RefRowProps {
  item: RefItem;
  leading?: ReactNode;
  deleting: boolean;
  onEdit: (item: RefItem) => void;
  onDelete: (name: string) => void;
}

function RefRow({ item, leading, deleting, onEdit, onDelete }: RefRowProps) {
  const { token } = theme.useToken();

  return (
    <BoardRow columns="auto minmax(0, 1fr) auto" areas='"leading title actions"' dimmed={deleting}>
      <div style={{ gridArea: "leading" }}>{leading}</div>
      <Typography.Text
        strong
        ellipsis
        styles={{ root: { gridArea: "title", minWidth: 0, fontSize: token.fontSizeLG } }}
      >
        {item.name}
      </Typography.Text>
      <RowActions
        confirmTitle={`Удалить «${item.name}»?`}
        deleting={deleting}
        onEdit={() => {
          onEdit(item);
        }}
        onDelete={() => {
          onDelete(item.name);
        }}
      />
    </BoardRow>
  );
}

export function RefListPage({ items, texts, renderLeading, children }: RefListPageProps) {
  const { message } = AntApp.useApp();
  const saveFetcher = useFetcher<MutationResult>();
  const deleteFetcher = useFetcher<MutationResult>();
  const [draft, setDraft] = useState<Draft>();

  const names = useMemo(() => items.map((item) => item.name), [items]);

  useEffect(() => {
    if (!saveFetcher.data) return;
    setDraft(undefined);
    void message.success(saveFetcher.data.created ? "Добавлено" : "Изменено");
  }, [saveFetcher.data, message]);

  useEffect(() => {
    if (deleteFetcher.data) void message.success("Удалено");
  }, [deleteFetcher.data, message]);

  const deletingName = deleteFetcher.state !== "idle" ? deleteFetcher.formData?.get("name") : null;

  const deleteItem = (name: string) => {
    void deleteFetcher.submit(toFormData({ intent: "delete", name }), { method: "post" });
  };

  return (
    <>
      <PageHeader
        title={texts.title}
        actions={
          <AddButton
            title={texts.addTitle}
            onClick={() => {
              setDraft({ item: null });
            }}
          />
        }
      />
      <PageContent>
        {items.length > 0 ? (
          <Board>
            {items.map((item) => (
              <RefRow
                key={item.name}
                item={item}
                leading={renderLeading ? renderLeading(item) : null}
                deleting={deletingName === item.name}
                onEdit={(current) => {
                  setDraft({ item: current });
                }}
                onDelete={deleteItem}
              />
            ))}
          </Board>
        ) : (
          <EmptyState
            text={texts.emptyText}
            action={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setDraft({ item: null });
                }}
              >
                Добавить
              </Button>
            }
          />
        )}
      </PageContent>
      <RefForm
        open={draft !== undefined}
        title={draft?.item ? texts.editTitle : texts.addTitle}
        placeholder={texts.placeholder}
        initial={draft?.item ?? null}
        saving={saveFetcher.state === "submitting"}
        names={names}
        onCancel={() => {
          setDraft(undefined);
        }}
        onSubmit={(item: RefItem) => {
          const formData = toFormData({
            intent: "save",
            original: draft?.item?.name ?? "",
            name: item.name,
          });
          if (item.logo) {
            formData.append("logo", item.logo);
          }
          // Кодирование по умолчанию превращает FormData в URLSearchParams и теряет файлы
          void saveFetcher.submit(formData, { method: "post", encType: "multipart/form-data" });
        }}
      >
        {children}
      </RefForm>
    </>
  );
}
