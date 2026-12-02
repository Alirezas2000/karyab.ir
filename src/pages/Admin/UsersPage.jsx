import { useCallback, useMemo, useState } from "react";
import { Eye, Trash2, UserCheck, UserX } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import {
  categoryService,
  jobService,
  packageService,
  requestService,
  userService,
} from "../../services/dataService.js";
import { deleteUserCascade, setUserBlocked } from "../../services/adminService.js";
import { formatDate, localized } from "../../utils/format.js";
import { normalizeText } from "../../utils/jobFilters.js";
import { toEnglishDigits } from "../../utils/validators.js";
import { getFullName } from "../../utils/user.js";
import Toolbar from "./components/Toolbar.jsx";
import DataTable from "./components/DataTable.jsx";
import Badge from "./components/Badge.jsx";
import ActionButton, { RowActions } from "./components/ActionButton.jsx";
import AdminDialog from "./components/AdminDialog.jsx";
import AdminConfirm from "./components/AdminConfirm.jsx";
import DetailList from "./components/DetailList.jsx";
import styles from "./UsersPage.module.css";

export default function UsersPage({ role }) {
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

  const data = useMemo(
    () => ({
      users: userService.getAll().filter((u) => u.role === role),
      jobs: jobService.getAll(),
      requests: requestService.getAll(),
    }),
    // version تغییر می‌کند تا فهرست بعد از هر عملیات دوباره خوانده شود
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [role, version]
  );

  const countOf = useCallback(
    (user) =>
      role === "employer"
        ? data.jobs.filter((j) => j.employerId === user.id).length
        : data.requests.filter((r) => r.freelancerId === user.id).length,
    [role, data]
  );

  const rows = useMemo(() => {
    const q = normalizeText(toEnglishDigits(query));
    return data.users
      .filter((user) => {
        const blocked = Boolean(user.blocked);
        if (status === "active" && blocked) return false;
        if (status === "blocked" && !blocked) return false;
        if (!q) return true;
        const haystack = normalizeText(
          [
            getFullName(user, "fa"),
            getFullName(user, "en"),
            user.phone,
            localized(user.companyName, "fa"),
            localized(user.companyName, "en"),
            localized(user.title, "fa"),
            localized(user.title, "en"),
          ].join(" ")
        );
        return q.split(/\s+/).every((word) => haystack.includes(word));
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }, [data, query, status]);

  const resetFilters = () => {
    setQuery("");
    setStatus("all");
  };

  const runConfirm = () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;

    let ok;
    if (action.kind === "block") ok = setUserBlocked(action.user.id, true);
    else if (action.kind === "unblock") ok = setUserBlocked(action.user.id, false);
    else ok = deleteUserCascade(action.user.id);

    if (!ok) {
      toast.error(t("admin.common.storageError"));
      return;
    }
    const toastKey = { block: "blocked", unblock: "unblocked", delete: "deleted" }[action.kind];
    toast.success(t(`admin.users.toast.${toastKey}`));
    if (detail && detail.id === action.user.id) setDetail(null);
    refresh();
  };

  const subtitleOf = (user) =>
    role === "employer" ? localized(user.companyName, lang) : localized(user.title, lang);

  const columns = [
    {
      key: "name",
      header: t("admin.users.columns.name"),
      render: (user) => {
        const name = getFullName(user, lang);
        return (
          <div className={styles.person}>
            <span className={styles.avatar}>
              {user.avatar ? <img src={user.avatar} alt="" /> : name.charAt(0)}
            </span>
            <div>
              <strong>{name}</strong>
              <span>{subtitleOf(user)}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: "phone",
      header: t("admin.users.columns.phone"),
      render: (user) => <bdi dir="ltr">{user.phone}</bdi>,
    },
    {
      key: "joined",
      header: t("admin.users.columns.joined"),
      render: (user) => (user.createdAt ? formatDate(user.createdAt, lang) : ""),
    },
    {
      key: "count",
      header: t(role === "employer" ? "admin.users.columns.projects" : "admin.users.columns.proposals"),
      render: (user) => countOf(user),
    },
    {
      key: "status",
      header: t("admin.users.columns.status"),
      render: (user) =>
        user.blocked ? (
          <Badge tone="danger">{t("admin.users.status.blocked")}</Badge>
        ) : (
          <Badge tone="success">{t("admin.users.status.active")}</Badge>
        ),
    },
    {
      key: "actions",
      header: t("admin.common.actions"),
      render: (user) => (
        <RowActions>
          <ActionButton label={t("admin.common.view")} Icon={Eye} onClick={() => setDetail(user)} />
          {user.blocked ? (
            <ActionButton
              label={t("admin.users.actions.unblock")}
              Icon={UserCheck}
              tone="success"
              onClick={() => setConfirm({ kind: "unblock", user })}
            />
          ) : (
            <ActionButton
              label={t("admin.users.actions.block")}
              Icon={UserX}
              tone="warning"
              onClick={() => setConfirm({ kind: "block", user })}
            />
          )}
          <ActionButton
            label={t("admin.common.delete")}
            Icon={Trash2}
            tone="danger"
            onClick={() => setConfirm({ kind: "delete", user })}
          />
        </RowActions>
      ),
    },
  ];

  const detailItems = (user) => {
    const separator = lang === "fa" ? "، " : ", ";
    const skills = localized(user.skills, lang);
    const plan = packageService.getById(user.planId);
    const items = [
      { label: t("admin.users.details.name"), value: getFullName(user, lang) },
      { label: t("admin.users.details.phone"), value: <bdi dir="ltr">{user.phone}</bdi> },
      { label: t("admin.users.details.role"), value: t(`roles.${user.role}`) },
      {
        label: t("admin.users.details.joined"),
        value: user.createdAt ? formatDate(user.createdAt, lang) : "",
      },
      {
        label: t("admin.users.details.status"),
        value: user.blocked ? (
          <Badge tone="danger">{t("admin.users.status.blocked")}</Badge>
        ) : (
          <Badge tone="success">{t("admin.users.status.active")}</Badge>
        ),
      },
    ];

    if (role === "employer") {
      items.push(
        { label: t("admin.users.details.company"), value: localized(user.companyName, lang) },
        { label: t("admin.users.details.projects"), value: countOf(user) }
      );
    } else {
      items.push(
        { label: t("admin.users.details.specialty"), value: localized(user.title, lang) },
        {
          label: t("admin.users.details.category"),
          value: localized(categoryService.getById(user.categoryId)?.name, lang),
        },
        {
          label: t("admin.users.details.plan"),
          value: plan ? localized(plan.name, lang) : t("admin.users.details.freePlan"),
        },
        { label: t("admin.users.details.proposals"), value: countOf(user) },
        {
          label: t("admin.users.details.skills"),
          value: Array.isArray(skills) ? skills.join(separator) : "",
          wide: true,
        },
        { label: t("admin.users.details.about"), value: localized(user.bio, lang), wide: true },
        {
          label: t("admin.users.details.experience"),
          value: Array.isArray(user.experience)
            ? user.experience.map((item) => `${item.role} — ${item.place}`).join("\n")
            : "",
          wide: true,
        }
      );
    }
    return items;
  };

  const confirmName = confirm ? getFullName(confirm.user, lang) : "";
  const confirmKeys = confirm
    ? {
        title: t(`admin.users.confirm.${confirm.kind}Title`),
        text: t(`admin.users.confirm.${confirm.kind}Text`, { name: confirmName }),
        label: t(`admin.users.confirm.${confirm.kind}`),
        danger: confirm.kind !== "unblock",
      }
    : null;

  return (
    <div>
      <h1 className="a-page-title">{t(role === "employer" ? "admin.nav.employers" : "admin.nav.freelancers")}</h1>
      <p className="a-page-sub">{t(`admin.users.subtitle.${role}`)}</p>

      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t("admin.users.searchPlaceholder")}
        filters={[
          {
            id: "status",
            label: t("admin.users.filterStatus"),
            value: status,
            onChange: setStatus,
            options: [
              { value: "all", label: t("admin.common.all") },
              { value: "active", label: t("admin.users.status.active") },
              { value: "blocked", label: t("admin.users.status.blocked") },
            ],
          },
        ]}
        count={rows.length}
        showReset={Boolean(query) || status !== "all"}
        onReset={resetFilters}
      />

      <DataTable
        key={`${query}|${status}|${role}`}
        columns={columns}
        rows={rows}
        emptyText={t("admin.common.empty")}
        caption={t(role === "employer" ? "admin.nav.employers" : "admin.nav.freelancers")}
        rowClass={(user) => (user.blocked ? styles.blockedRow : undefined)}
      />

      {detail && (
        <AdminDialog
          title={t("admin.users.details.title")}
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
          title={confirmKeys.title}
          message={confirmKeys.text}
          confirmLabel={confirmKeys.label}
          danger={confirmKeys.danger}
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}