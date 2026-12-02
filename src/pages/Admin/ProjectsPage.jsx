import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Ban, Check, Eye, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { categoryService, jobService, requestService } from "../../services/dataService.js";
import { deleteJobCascade, setJobModeration } from "../../services/adminService.js";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import { normalizeText } from "../../utils/jobFilters.js";
import Toolbar from "./components/Toolbar.jsx";
import DataTable from "./components/DataTable.jsx";
import Badge from "./components/Badge.jsx";
import ActionButton, { RowActions } from "./components/ActionButton.jsx";
import AdminDialog from "./components/AdminDialog.jsx";
import AdminConfirm from "./components/AdminConfirm.jsx";
import DetailList from "./components/DetailList.jsx";

const STATUS_TONES = { open: "info", inProgress: "warning", completed: "success" };
const statusOf = (job) => (job.status === "inProgress" || job.status === "completed" ? job.status : "open");
const moderationOf = (job) => (job.moderation === "rejected" ? "rejected" : "approved");

export default function ProjectsPage() {
  const { t, lang, localePath } = useLanguage();
  const { reloadAll } = useData();
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [moderation, setModeration] = useState("all");
  const [category, setCategory] = useState("all");
  const [detail, setDetail] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const refresh = useCallback(() => {
    reloadAll();
    setVersion((v) => v + 1);
  }, [reloadAll]);

  const data = useMemo(
    () => ({ jobs: jobService.getAll(), requests: requestService.getAll() }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version]
  );
  const categories = useMemo(() => categoryService.getAll(), []);

  const proposalCount = useCallback(
    (job) => data.requests.filter((r) => String(r.jobId) === String(job.id)).length,
    [data]
  );

  const rows = useMemo(() => {
    const q = normalizeText(query);
    return data.jobs
      .filter((job) => {
        if (status !== "all" && statusOf(job) !== status) return false;
        if (moderation !== "all" && moderationOf(job) !== moderation) return false;
        if (category !== "all" && job.categoryId !== category) return false;
        if (!q) return true;
        const cat = categoryService.getById(job.categoryId);
        const haystack = normalizeText(
          [
            localized(job.title, "fa"),
            localized(job.title, "en"),
            localized(job.employerName, "fa"),
            localized(job.employerName, "en"),
            localized(cat?.name, "fa"),
            localized(cat?.name, "en"),
          ].join(" ")
        );
        return q.split(/\s+/).every((word) => haystack.includes(word));
      })
      .sort(
        (a, b) =>
          String(b.publishedAt).localeCompare(String(a.publishedAt)) || Number(b.id) - Number(a.id)
      );
  }, [data, query, status, moderation, category]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
    setModeration("all");
    setCategory("all");
  };

  const approve = (job) => {
    if (!setJobModeration(job.id, "approved")) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    toast.success(t("admin.projects.toast.approved"));
    refresh();
  };

  const runConfirm = () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;

    const ok =
      action.kind === "reject"
        ? setJobModeration(action.job.id, "rejected")
        : deleteJobCascade(action.job.id);
    if (!ok) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    toast.success(t(`admin.projects.toast.${action.kind === "reject" ? "rejected" : "deleted"}`));
    if (detail && detail.id === action.job.id) setDetail(null);
    refresh();
  };

  const moderationBadge = (job) =>
    moderationOf(job) === "rejected" ? (
      <Badge tone="danger">{t("admin.moderation.rejected")}</Badge>
    ) : (
      <Badge tone="success">{t("admin.moderation.approved")}</Badge>
    );

  const statusBadge = (job) => (
    <Badge tone={STATUS_TONES[statusOf(job)]}>{t(`admin.dashboard.status.${statusOf(job)}`)}</Badge>
  );

  const columns = [
    {
      key: "title",
      header: t("admin.projects.columns.title"),
      render: (job) => <strong>{localized(job.title, lang)}</strong>,
    },
    {
      key: "employer",
      header: t("admin.projects.columns.employer"),
      render: (job) => localized(job.employerName, lang),
    },
    {
      key: "category",
      header: t("admin.projects.columns.category"),
      render: (job) => localized(categoryService.getById(job.categoryId)?.name, lang),
    },
    {
      key: "budget",
      header: t("admin.projects.columns.budget"),
      render: (job) => `${formatNumber(job.price, lang)} ${t("common.toman")}`,
    },
    { key: "status", header: t("admin.projects.columns.status"), render: statusBadge },
    { key: "moderation", header: t("admin.projects.columns.moderation"), render: moderationBadge },
    {
      key: "published",
      header: t("admin.projects.columns.published"),
      render: (job) => (job.publishedAt ? formatDate(job.publishedAt, lang) : ""),
    },
    {
      key: "actions",
      header: t("admin.common.actions"),
      render: (job) => (
        <RowActions>
          <ActionButton label={t("admin.common.view")} Icon={Eye} onClick={() => setDetail(job)} />
          {moderationOf(job) === "rejected" ? (
            <ActionButton
              label={t("admin.projects.actions.approve")}
              Icon={Check}
              tone="success"
              onClick={() => approve(job)}
            />
          ) : (
            <ActionButton
              label={t("admin.projects.actions.reject")}
              Icon={Ban}
              tone="warning"
              onClick={() => setConfirm({ kind: "reject", job })}
            />
          )}
          <ActionButton
            label={t("admin.common.delete")}
            Icon={Trash2}
            tone="danger"
            onClick={() => setConfirm({ kind: "delete", job })}
          />
        </RowActions>
      ),
    },
  ];

  const detailItems = (job) => {
    const separator = lang === "fa" ? "، " : ", ";
    const skills = localized(job.skills, lang);
    return [
      { label: t("admin.projects.details.projectTitle"), value: localized(job.title, lang), wide: true },
      { label: t("admin.projects.details.employer"), value: localized(job.employerName, lang) },
      {
        label: t("admin.projects.details.category"),
        value: localized(categoryService.getById(job.categoryId)?.name, lang),
      },
      {
        label: t("admin.projects.details.budget"),
        value: `${formatNumber(job.price, lang)} ${t("common.toman")}`,
      },
      {
        label: t("admin.projects.details.duration"),
        value: t("common.days", { count: formatNumber(job.durationDays, lang) }),
      },
      { label: t("admin.projects.details.status"), value: statusBadge(job) },
      { label: t("admin.projects.details.moderation"), value: moderationBadge(job) },
      {
        label: t("admin.projects.details.published"),
        value: job.publishedAt ? formatDate(job.publishedAt, lang) : "",
      },
      { label: t("admin.projects.details.proposals"), value: formatNumber(proposalCount(job), lang) },
      {
        label: t("admin.projects.details.skills"),
        value: Array.isArray(skills) ? skills.join(separator) : "",
        wide: true,
      },
      {
        label: t("admin.projects.details.description"),
        value: localized(job.description, lang),
        wide: true,
      },
      { label: t("admin.projects.details.terms"), value: localized(job.terms, lang), wide: true },
    ];
  };

  return (
    <div>
      <h1 className="a-page-title">{t("admin.nav.projects")}</h1>
      <p className="a-page-sub">{t("admin.projects.subtitle")}</p>

      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t("admin.projects.searchPlaceholder")}
        filters={[
          {
            id: "status",
            label: t("admin.projects.filterStatus"),
            value: status,
            onChange: setStatus,
            options: [
              { value: "all", label: t("admin.common.all") },
              ...["open", "inProgress", "completed"].map((key) => ({
                value: key,
                label: t(`admin.dashboard.status.${key}`),
              })),
            ],
          },
          {
            id: "moderation",
            label: t("admin.projects.filterModeration"),
            value: moderation,
            onChange: setModeration,
            options: [
              { value: "all", label: t("admin.common.all") },
              { value: "approved", label: t("admin.moderation.approved") },
              { value: "rejected", label: t("admin.moderation.rejected") },
            ],
          },
          {
            id: "category",
            label: t("admin.projects.filterCategory"),
            value: category,
            onChange: setCategory,
            options: [
              { value: "all", label: t("admin.common.all") },
              ...categories.map((c) => ({ value: c.id, label: localized(c.name, lang) })),
            ],
          },
        ]}
        count={rows.length}
        showReset={Boolean(query) || status !== "all" || moderation !== "all" || category !== "all"}
        onReset={resetFilters}
      />

      <DataTable
        key={`${query}|${status}|${moderation}|${category}`}
        columns={columns}
        rows={rows}
        emptyText={t("admin.common.empty")}
        caption={t("admin.nav.projects")}
      />

      {detail && (
        <AdminDialog
          title={t("admin.projects.details.title")}
          onClose={() => setDetail(null)}
          footer={
            <>
              {moderationOf(detail) === "approved" && (
                <Link
                  to={localePath(`/jobs/${detail.id}`)}
                  className="a-btn a-btn-primary"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("admin.projects.details.viewOnSite")}
                </Link>
              )}
              <button type="button" className="a-btn a-btn-outline" onClick={() => setDetail(null)}>
                {t("admin.common.close")}
              </button>
            </>
          }
        >
          <DetailList items={detailItems(detail)} />
        </AdminDialog>
      )}

      {confirm && (
        <AdminConfirm
          title={t(`admin.projects.confirm.${confirm.kind}Title`)}
          message={t(`admin.projects.confirm.${confirm.kind}Text`, {
            title: localized(confirm.job.title, lang),
          })}
          confirmLabel={t(`admin.projects.confirm.${confirm.kind}`)}
          danger
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}