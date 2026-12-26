import { useEffect, useMemo, useState } from "react";
import {
  App as AntApp,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Tag,
  Tooltip,
  Typography,
  theme,
} from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useFetcher, useLoaderData } from "react-router";
import { BankLogo } from "@/components/BankLogo";
import { CashbackForm, type CashbackFormValues } from "@/components/CashbackForm";
import { DeleteButton } from "@/components/DeleteButton";
import { PageContent, PageHeader } from "@/components/PageHeader";
import { toFormData } from "@/lib/formData";
import { px } from "@/theme";
import {
  CATEGORY_COLORS,
  type Cashback,
  type CashbackListData,
  type MutationResult,
} from "@/types";

/** `null` вместо записи — форма нового кешбека; `undefined` — форма закрыта. */
type Draft = { cashback: Cashback | null } | undefined;

interface CashbackCardProps {
  cashback: Cashback;
  logo?: Blob;
  deleting: boolean;
  onEdit: (cashback: Cashback) => void;
  onDelete: (id: string) => void;
}

function CashbackCard({ cashback, logo, deleting, onEdit, onDelete }: CashbackCardProps) {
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
      <BankLogo logo={logo} />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: `${px(token.marginXXS)} ${px(token.margin)}`,
          flex: 1,
          minWidth: 0,
        }}
      >
        <Typography.Text
          strong
          ellipsis
          style={{ fontSize: token.fontSizeLG, flex: "1 1 auto", minWidth: 0 }}
        >
          {cashback.bank}
        </Typography.Text>
        <Tag
          color={CATEGORY_COLORS[cashback.category] ?? "default"}
          styles={{ root: { marginInlineEnd: 0, flexShrink: 0 } }}
        >
          {cashback.category}
        </Tag>
      </div>
      <Typography.Text
        type="success"
        strong
        styles={{
          root: {
            fontSize: token.fontSizeHeading4,
            flexShrink: 0,
            fontVariantNumeric: "tabular-nums",
          },
        }}
      >
        {cashback.percent}%
      </Typography.Text>
      <Tooltip title="Изменить">
        <Button
          size="small"
          type="text"
          icon={<EditOutlined />}
          aria-label="Изменить"
          onClick={() => {
            onEdit(cashback);
          }}
        />
      </Tooltip>
      <DeleteButton
        confirmTitle="Удалить кешбек?"
        confirmDescription={`«${cashback.bank}» — ${cashback.category}`}
        loading={deleting}
        onConfirm={() => {
          onDelete(cashback.id);
        }}
      />
    </Card>
  );
}

export function CashbackListPage() {
  const { message } = AntApp.useApp();
  const { token } = theme.useToken();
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

  return (
    <>
      <PageHeader
        actions={
          <Tooltip title="Добавить">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              aria-label="Добавить"
              onClick={() => {
                setDraft({ cashback: null });
              }}
            />
          </Tooltip>
        }
      />
      <PageContent>
        {sorted.length > 0 ? (
          <Row gutter={[token.marginXS, token.marginXS]}>
            {sorted.map((cashback) => (
              <Col key={cashback.id} span={24}>
                <CashbackCard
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
              </Col>
            ))}
          </Row>
        ) : (
          <Empty description="Пока нет кешбеков — добавьте первый" />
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
