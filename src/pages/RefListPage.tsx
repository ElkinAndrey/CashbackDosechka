import { useEffect, useMemo, useState, type ReactNode } from "react";
import { App as AntApp, Button, Card, Col, Empty, Row, Tooltip, Typography, theme } from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useFetcher } from "react-router";
import { DeleteButton } from "@/components/DeleteButton";
import { PageContent, PageHeader } from "@/components/PageHeader";
import { RefForm } from "@/components/RefForm";
import { toFormData } from "@/lib/formData";
import { px } from "@/theme";
import type { MutationResult, RefItem } from "@/types";

export interface RefTexts {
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

interface RefCardProps {
  item: RefItem;
  leading?: ReactNode;
  deleting: boolean;
  onEdit: (item: RefItem) => void;
  onDelete: (name: string) => void;
}

function RefCard({ item, leading, deleting, onEdit, onDelete }: RefCardProps) {
  const { token } = theme.useToken();
  return (
    <Card
      size="small"
      hoverable
      styles={{
        body: {
          display: "flex",
          alignItems: "center",
          gap: token.marginSM,
          padding: `${px(token.paddingSM)} ${px(token.padding)}`,
        },
      }}
    >
      {leading}
      <Typography.Text strong ellipsis style={{ fontSize: token.fontSizeLG, flex: 1, minWidth: 0 }}>
        {item.name}
      </Typography.Text>
      <Tooltip title="Изменить">
        <Button
          size="small"
          type="text"
          icon={<EditOutlined />}
          aria-label="Изменить"
          onClick={() => {
            onEdit(item);
          }}
        />
      </Tooltip>
      <DeleteButton
        confirmTitle={`Удалить «${item.name}»?`}
        loading={deleting}
        onConfirm={() => {
          onDelete(item.name);
        }}
      />
    </Card>
  );
}

export function RefListPage({ items, texts, renderLeading, children }: RefListPageProps) {
  const { message } = AntApp.useApp();
  const { token } = theme.useToken();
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
        actions={
          <Tooltip title={texts.addTitle}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              aria-label={texts.addTitle}
              onClick={() => {
                setDraft({ item: null });
              }}
            />
          </Tooltip>
        }
      />
      <PageContent>
        {items.length > 0 ? (
          <Row gutter={[token.marginXS, token.marginXS]}>
            {items.map((item) => (
              <Col key={item.name} span={24}>
                <RefCard
                  item={item}
                  leading={renderLeading ? renderLeading(item) : null}
                  deleting={deletingName === item.name}
                  onEdit={(current) => {
                    setDraft({ item: current });
                  }}
                  onDelete={deleteItem}
                />
              </Col>
            ))}
          </Row>
        ) : (
          <Empty description={texts.emptyText} />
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
