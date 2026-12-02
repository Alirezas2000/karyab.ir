import { useCallback, useMemo, useState } from "react";
import { Eye, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { jobService, requestService, userService } from "../../services/dataService.js";
import { conversationService } from "../../services/conversationService.js";
import { deleteRequest } from "../../services/adminService.js";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import { normalizeText } from "../../utils/jobFilters.js";
import { getDisplayName, getFullName } from "../../utils/user.js";
import Toolbar from "./components/Toolbar.jsx";
import DataTable from "./components/DataTable.jsx";
import Badge from "./components/Badge.jsx";
import ActionButton, { RowActions } from "./components/ActionButton.jsx";
import AdminDialog from "./components/AdminDialog.jsx";
import AdminConfirm from "./components/AdminConfirm.jsx";
import DetailList from "./components/DetailList.jsx";

const STATUS_TONES = { pending: "warning", accepted: "success", rejected: "danger" };

export default function RequestsPage() {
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

  const all = useMemo(() => {
    const jobsById = Object.fromEntries(jobService.getAll().map((j) => [String(j.id), j]));
    const usersById = Object.fromEntries(userService.getAll().map((u) => [u.id, u]));
    return requestService.getAll().map((request) => ({
      ...request,
      job: jobsById[String(request.jobId)] || null,
      freelancer: usersById[request.freelancerId] || null,
      employer: usersById[request.employerId] || null,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  const projectName = (r) => (r.job ? localized(r.job.title, lang) : t("admin.common.deletedProject"));
  const freelancerName = (r) =>
    r.freelancer ? getFullName(r.freelancer, lang) : t("admin.common.deletedUser");
  const employerName = (r) =>
    r.employer
      ? getDisplayName(r.employer, lang)
      : localized(r.job?.employerName, lang) || t("admin.common.deletedUser");

  const rows = useMemo(() => {
    const q = normalizeText(query);
    return all
      .filter((r) => {
        if (status !== "all" && r.status !== status) return false;
        if (!q) return true;
        const haystack = normalizeText(
          [
            localized(r.job?.title, "fa"),
            localized(r.job?.title, "en"),
            getFullName(r.freelancer, "fa"),
            getFullName(r.freelancer, "en"),
            getDisplayName(r.employer, "fa"),
            getDisplayName(r.employer, "en"),
            localized(r.job?.employerName, "fa"),
            localized(r.job?.employerName, "en"),
          ].join(" ")
        );
        return q.split(/\s+/).every((word) => haystack.includes(word));
      })
      .sort(
        (a, b) =>
          String(b.createdAt).localeCompare(String(a.createdAt)) || Number(b.id) - Number(a.id)
      );
  }, [all, query, status]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
  };

  const runDelete = () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;
    if (!deleteRequest(action.request.id)) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    toast.success(t("admin.requests.toast.deleted"));
    if (detail && detail.id === action.request.id) setDetail(null);
    refresh();
  };

  const statusBadge = (r) => (
    <Badge tone={STATUS_TONES[r.status] || "neutral"}>{t(`admin.dashboard.status.${r.status}`)}</Badge>
  );

  const columns = [
    {
      key: "project",
      header: t("admin.requests.columns.project"),
      render: (r) => <strong>{projectName(r)}</strong>,
    },
    { key: "freelancer", header: t("admin.requests.columns.freelancer"), render: freelancerName },
    { key: "employer", header: t("admin.requests.columns.employer"), render: employerName },
    {
      key: "price",
      header: t("admin.requests.columns.price"),
      render: (r) => `${formatNumber(r.price, lang)} ${t("common.toman")}`,
    },
    {
      key: "duration",
      header: t("admin.requests.columns.duration"),
      render: (r) => t("common.days", { count: formatNumber(r.durationDays, lang) }),
    },
    { key: "status", header: t("admin.requests.columns.status"), render: statusBadge },
    {
      key: "sent",
      header: t("admin.requests.columns.sent"),
      render: (r) => (r.createdAt ? formatDate(r.createdAt, lang) : ""),
    },
    {
      key: "actions",
      header: t("admin.common.actions"),
      render: (r) => (
        <RowActions>
          <ActionButton label={t("admin.common.view")} Icon={Eye} onClick={() => setDetail(r)} />
          <ActionButton
            label={t("admin.common.delete")}
            Icon={Trash2}
            tone="danger"
            onClick={() => setConfirm({ request: r })}
          />
        </RowActions>
      ),
    },
  ];

  const detailItems = (r) => {
    const conversation = conversationService.getByRequestId(r.id);
    const agreement = conversation?.agreement?.status || "none";
    return [
      { label: t("admin.requests.columns.project"), value: projectName(r), wide: true },
      { label: t("admin.requests.columns.freelancer"), value: freelancerName(r) },
      { label: t("admin.requests.columns.employer"), value: employerName(r) },
      {
        label: t("admin.requests.columns.price"),
        value: `${formatNumber(r.price, lang)} ${t("common.toman")}`,
      },
      {
        label: t("admin.requests.columns.duration"),
        value: t("common.days", { count: formatNumber(r.durationDays, lang) }),
      },
      { label: t("admin.requests.columns.status"), value: statusBadge(r) },
      {
        label: t("admin.requests.columns.sent"),
        value: r.createdAt ? formatDate(r.createdAt, lang) : "",
      },
      {
        label: t("admin.requests.details.decided"),
        value: r.decidedAt ? formatDate(r.decidedAt, lang) : "",
      },
      {
        label: t("admin.requests.details.chat"),
        value: conversation
          ? t("admin.requests.details.chatCreated")
          : t("admin.requests.details.chatNone"),
      },
      {
        label: t("admin.requests.details.agreement"),
        value: conversation ? t(`admin.requests.agreement.${agreement}`) : "",
      },
      { label: t("admin.requests.details.message"), value: localized(r.message, lang), wide: true },
    ];
  };

  return (
    <div>
      <h1 className="a-page-title">{t("admin.nav.requests")}</h1>
      <p className="a-page-sub">{t("admin.requests.subtitle")}</p>

      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t("admin.requests.searchPlaceholder")}
        filters={[
          {
            id: "status",
            label: t("admin.requests.filterStatus"),
            value: status,
            onChange: setStatus,
            options: [
              { value: "all", label: t("admin.common.all") },
              ...["pending", "accepted", "rejected"].map((key) => ({
                value: key,
                label: t(`admin.dashboard.status.${key}`),
              })),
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
        caption={t("admin.nav.requests")}
      />

      {detail && (
        <AdminDialog
          title={t("admin.requests.details.title")}
          onClose={() => setDetail(null)}
          footer={
            <button type="button" className="a-btn a-btn-outline" onClick={() => setDetail(null)}>
              {t("admin.common.close")}
            </button>
          }
        >
          <DetailList items={detailItems(detail)} />
        </AdminDialog>
      )}

      {confirm && (
        <AdminConfirm
          title={t("admin.requests.confirm.deleteTitle")}
          message={t("admin.requests.confirm.deleteText", {
            freelancer: freelancerName(confirm.request),
            project: projectName(confirm.request),
          })}
          confirmLabel={t("admin.requests.confirm.delete")}
          danger
          onConfirm={runDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}