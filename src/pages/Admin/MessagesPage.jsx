import { useCallback, useMemo, useState } from "react";
import { Eye, MailCheck, MailOpen, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { messageService } from "../../services/dataService.js";
import { deleteMessage, setMessageRead } from "../../services/adminService.js";
import { formatDateTime, formatNumber } from "../../utils/format.js";
import { normalizeText } from "../../utils/jobFilters.js";
import Toolbar from "./components/Toolbar.jsx";
import DataTable from "./components/DataTable.jsx";
import Badge from "./components/Badge.jsx";
import ActionButton, { RowActions } from "./components/ActionButton.jsx";
import AdminDialog from "./components/AdminDialog.jsx";
import AdminConfirm from "./components/AdminConfirm.jsx";
import DetailList from "./components/DetailList.jsx";
import styles from "./MessagesPage.module.css";

export default function MessagesPage() {
  const { t, lang } = useLanguage();
  const { reloadAll } = useData();
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [detail, setDetail] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const refresh = useCallback(() => {
    reloadAll();
    setVersion((v) => v + 1);
  }, [reloadAll]);

  const messages = useMemo(
    () => messageService.getAll(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version]
  );
  const unread = messages.filter((m) => !m.read).length;

  const rows = useMemo(() => {
    const q = normalizeText(query);
    return messages
      .filter((m) => {
        if (status === "unread" && m.read) return false;
        if (status === "read" && !m.read) return false;
        if (!q) return true;
        const haystack = normalizeText([m.name, m.email, m.subject, m.message].join(" "));
        return q.split(/\s+/).every((word) => haystack.includes(word));
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }, [messages, query, status]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
  };

  const openMessage = (message) => {
    setDetail(message);
    if (!message.read && setMessageRead(message.id, true)) refresh();
  };

  const toggleRead = (message) => {
    const next = !message.read;
    if (!setMessageRead(message.id, next)) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    toast.success(t(`admin.messages.toast.${next ? "read" : "unread"}`));
    refresh();
  };

  const runDelete = () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;
    if (!deleteMessage(action.message.id)) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    toast.success(t("admin.messages.toast.deleted"));
    if (detail && detail.id === action.message.id) setDetail(null);
    refresh();
  };

  const columns = [
    {
      key: "sender",
      header: t("admin.messages.columns.sender"),
      render: (m) => (
        <div className={styles.sender}>
          <strong>{m.name}</strong>
          <bdi dir="ltr">{m.email}</bdi>
        </div>
      ),
    },
    {
      key: "subject",
      header: t("admin.messages.columns.subject"),
      render: (m) => <span className={styles.subject}>{m.subject}</span>,
    },
    {
      key: "date",
      header: t("admin.messages.columns.date"),
      render: (m) => (m.createdAt ? formatDateTime(m.createdAt, lang) : ""),
    },
    {
      key: "status",
      header: t("admin.messages.columns.status"),
      render: (m) =>
        m.read ? (
          <Badge tone="neutral">{t("admin.messages.status.read")}</Badge>
        ) : (
          <Badge tone="warning">{t("admin.messages.status.unread")}</Badge>
        ),
    },
    {
      key: "actions",
      header: t("admin.common.actions"),
      render: (m) => (
        <RowActions>
          <ActionButton label={t("admin.common.view")} Icon={Eye} onClick={() => openMessage(m)} />
          <ActionButton
            label={t(m.read ? "admin.messages.actions.markUnread" : "admin.messages.actions.markRead")}
            Icon={m.read ? MailOpen : MailCheck}
            tone="success"
            onClick={() => toggleRead(m)}
          />
          <ActionButton
            label={t("admin.common.delete")}
            Icon={Trash2}
            tone="danger"
            onClick={() => setConfirm({ message: m })}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <div>
      <h1 className="a-page-title">{t("admin.nav.messages")}</h1>
      <p className="a-page-sub">
        {t("admin.messages.subtitle")}
        {unread > 0 && (
          <>
            {" — "}
            <strong>{t("admin.messages.unreadCount", { count: formatNumber(unread, lang) })}</strong>
          </>
        )}
      </p>

      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t("admin.messages.searchPlaceholder")}
        filters={[
          {
            id: "status",
            label: t("admin.messages.filterStatus"),
            value: status,
            onChange: setStatus,
            options: [
              { value: "all", label: t("admin.common.all") },
              { value: "unread", label: t("admin.messages.status.unread") },
              { value: "read", label: t("admin.messages.status.read") },
            ],
          },
        ]}
        count={rows.length}
        showReset={Boolean(query) || status !== "all"}
        onReset={resetFilters}
      />

      <DataTable
        key={`${query}|${status}`}
        columns={columns}
        rows={rows}
        emptyText={t("admin.common.empty")}
        caption={t("admin.nav.messages")}
        rowClass={(m) => (m.read ? undefined : styles.unreadRow)}
      />

      {detail && (
        <AdminDialog
          title={t("admin.messages.details.title")}
          onClose={() => setDetail(null)}
          footer={
            <button type="button" className="a-btn a-btn-outline" onClick={() => setDetail(null)}>
              {t("admin.common.close")}
            </button>
          }
        >
          <DetailList
            items={[
              { label: t("admin.messages.details.name"), value: detail.name },
              { label: t("admin.messages.details.email"), value: <bdi dir="ltr">{detail.email}</bdi> },
              { label: t("admin.messages.details.subject"), value: detail.subject, wide: true },
              {
                label: t("admin.messages.details.date"),
                value: detail.createdAt ? formatDateTime(detail.createdAt, lang) : "",
              },
              { label: t("admin.messages.details.message"), value: detail.message, wide: true },
            ]}
          />
        </AdminDialog>
      )}

      {confirm && (
        <AdminConfirm
          title={t("admin.messages.confirm.deleteTitle")}
          message={t("admin.messages.confirm.deleteText", { subject: confirm.message.subject })}
          confirmLabel={t("admin.messages.confirm.delete")}
          danger
          onConfirm={runDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}