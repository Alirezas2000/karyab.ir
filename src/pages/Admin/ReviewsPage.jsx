import { useCallback, useMemo, useState } from "react";
import { Ban, Check, Star, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { reviewService } from "../../services/dataService.js";
import { deleteReview, setReviewStatus } from "../../services/adminService.js";
import { formatNumber, localized } from "../../utils/format.js";
import { normalizeText } from "../../utils/jobFilters.js";
import Toolbar from "./components/Toolbar.jsx";
import DataTable from "./components/DataTable.jsx";
import Badge from "./components/Badge.jsx";
import ActionButton, { RowActions } from "./components/ActionButton.jsx";
import AdminConfirm from "./components/AdminConfirm.jsx";
import styles from "./ReviewsPage.module.css";

const STATUS_TONES = { approved: "success", rejected: "danger", pending: "warning" };
const statusOf = (review) => review.status || "approved";

function Stars({ rating, label }) {
  return (
    <span className={styles.stars} role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={14} fill={n <= rating ? "currentColor" : "none"} aria-hidden="true" />
      ))}
    </span>
  );
}

export default function ReviewsPage() {
  const { t, lang } = useLanguage();
  const { reloadAll } = useData();
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [confirm, setConfirm] = useState(null);

  const refresh = useCallback(() => {
    reloadAll();
    setVersion((v) => v + 1);
  }, [reloadAll]);

  const reviews = useMemo(
    () => reviewService.getAll(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version]
  );

  const rows = useMemo(() => {
    const q = normalizeText(query);
    return reviews
      .filter((r) => {
        if (status !== "all" && statusOf(r) !== status) return false;
        if (!q) return true;
        const haystack = normalizeText(
          [
            localized(r.name, "fa"),
            localized(r.name, "en"),
            localized(r.role, "fa"),
            localized(r.role, "en"),
            localized(r.text, "fa"),
            localized(r.text, "en"),
          ].join(" ")
        );
        return q.split(/\s+/).every((word) => haystack.includes(word));
      })
      .sort((a, b) => Number(b.id) - Number(a.id));
  }, [reviews, query, status]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
  };

  const changeStatus = (review, next) => {
    if (!setReviewStatus(review.id, next)) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    toast.success(t(`admin.reviews.toast.${next}`));
    refresh();
  };

  const runDelete = () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;
    if (!deleteReview(action.review.id)) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    toast.success(t("admin.reviews.toast.deleted"));
    refresh();
  };

  const columns = [
    {
      key: "author",
      header: t("admin.reviews.columns.author"),
      render: (r) => (
        <div className={styles.author}>
          <strong>{localized(r.name, lang)}</strong>
          <span>{localized(r.role, lang)}</span>
        </div>
      ),
    },
    {
      key: "rating",
      header: t("admin.reviews.columns.rating"),
      render: (r) => (
        <Stars rating={r.rating} label={`${formatNumber(r.rating, lang)} / ${formatNumber(5, lang)}`} />
      ),
    },
    {
      key: "text",
      header: t("admin.reviews.columns.text"),
      render: (r) => <span className={styles.text}>{localized(r.text, lang)}</span>,
    },
    {
      key: "status",
      header: t("admin.reviews.columns.status"),
      render: (r) => (
        <Badge tone={STATUS_TONES[statusOf(r)] || "neutral"}>
          {t(`admin.reviews.status.${statusOf(r)}`)}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: t("admin.common.actions"),
      render: (r) => (
        <RowActions>
          {statusOf(r) !== "approved" && (
            <ActionButton
              label={t("admin.reviews.actions.approve")}
              Icon={Check}
              tone="success"
              onClick={() => changeStatus(r, "approved")}
            />
          )}
          {statusOf(r) !== "rejected" && (
            <ActionButton
              label={t("admin.reviews.actions.reject")}
              Icon={Ban}
              tone="warning"
              onClick={() => changeStatus(r, "rejected")}
            />
          )}
          <ActionButton
            label={t("admin.common.delete")}
            Icon={Trash2}
            tone="danger"
            onClick={() => setConfirm({ review: r })}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <div>
      <h1 className="a-page-title">{t("admin.nav.reviews")}</h1>
      <p className="a-page-sub">{t("admin.reviews.subtitle")}</p>

      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t("admin.reviews.searchPlaceholder")}
        filters={[
          {
            id: "status",
            label: t("admin.reviews.filterStatus"),
            value: status,
            onChange: setStatus,
            options: [
              { value: "all", label: t("admin.common.all") },
              ...["approved", "rejected", "pending"].map((key) => ({
                value: key,
                label: t(`admin.reviews.status.${key}`),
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
        caption={t("admin.nav.reviews")}
      />

      {confirm && (
        <AdminConfirm
          title={t("admin.reviews.confirm.deleteTitle")}
          message={t("admin.reviews.confirm.deleteText", {
            name: localized(confirm.review.name, lang),
          })}
          confirmLabel={t("admin.reviews.confirm.delete")}
          danger
          onConfirm={runDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}