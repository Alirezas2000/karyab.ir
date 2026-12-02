import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Inbox, MessagesSquare, Plus } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import ConfirmModal from "../../components/Modal/ConfirmModal.jsx";
import ProjectItem from "./ProjectItem.jsx";
import RequestCard from "./RequestCard.jsx";
import { userService } from "../../services/dataService.js";
import { formatDate, formatNumber, localized } from "../../utils/format.js";
import { getFullName } from "../../utils/user.js";
import styles from "./EmployerPanel.module.css";

const TABS = ["projects", "active", "received", "accepted", "rejected", "chats"];

const byNewest = (a, b) =>
  String(b.createdAt || b.publishedAt).localeCompare(String(a.createdAt || a.publishedAt)) ||
  Number(b.id) - Number(a.id);

export default function EmployerPanel() {
  const { t, lang, localePath } = useLanguage();
  const { user } = useAuth();
    const {
    allJobs: jobs,
    requests,
    conversations,
    getJobById,
    getCategoryById,
    decideRequest,
    completeJob,
  } = useData();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [confirm, setConfirm] = useState(null);

  const requestedTab = searchParams.get("tab");
  const tab = TABS.includes(requestedTab) ? requestedTab : "projects";

  const usersById = useMemo(
    () => Object.fromEntries(userService.getAll().map((u) => [u.id, u])),
    // با هر تغییر در درخواست‌ها، فهرست کاربران هم دوباره خوانده می‌شود
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [requests]
  );

  const myJobs = useMemo(
    () => jobs.filter((j) => j.employerId === user.id).sort(byNewest),
    [jobs, user.id]
  );
  const myRequests = useMemo(
    () => requests.filter((r) => r.employerId === user.id).sort(byNewest),
    [requests, user.id]
  );
  const myConversations = useMemo(
    () => conversations.filter((c) => c.employerId === user.id).sort(byNewest),
    [conversations, user.id]
  );

  const lists = useMemo(
    () => ({
      projects: myJobs,
      active: myJobs.filter((j) => ["open", "inProgress"].includes(j.status || "open")),
      received: myRequests.filter((r) => r.status === "pending"),
      accepted: myRequests.filter((r) => r.status === "accepted"),
      rejected: myRequests.filter((r) => r.status === "rejected"),
      chats: myConversations,
    }),
    [myJobs, myRequests, myConversations]
  );

  const requestStats = useMemo(() => {
    const map = {};
    myRequests.forEach((r) => {
      const entry = map[r.jobId] || { pending: 0, total: 0 };
      entry.total += 1;
      if (r.status === "pending") entry.pending += 1;
      map[r.jobId] = entry;
    });
    return map;
  }, [myRequests]);

  const selectTab = (key) => {
    setSearchParams(key === "projects" ? {} : { tab: key }, { replace: true });
  };

  const describeRequest = (request) => {
    const job = getJobById(request.jobId);
    const freelancer = usersById[request.freelancerId];
    return {
      project: job ? localized(job.title, lang) : t("employer.request.unknownProject"),
      name: freelancer ? getFullName(freelancer, lang) : t("employer.request.unknownFreelancer"),
    };
  };

  const askAccept = (request) => {
    const info = describeRequest(request);
    setConfirm({
      type: "accept",
      id: request.id,
      title: t("employer.confirm.acceptTitle"),
      message: t("employer.confirm.acceptText", info),
      danger: false,
    });
  };

  const askReject = (request) => {
    const info = describeRequest(request);
    setConfirm({
      type: "reject",
      id: request.id,
      title: t("employer.confirm.rejectTitle"),
      message: t("employer.confirm.rejectText", info),
      danger: true,
    });
  };

  const askComplete = (job) => {
    setConfirm({
      type: "complete",
      id: job.id,
      title: t("employer.confirm.completeTitle"),
      message: t("employer.confirm.completeText", { project: localized(job.title, lang) }),
      danger: false,
    });
  };

  const handleConfirm = () => {
    const action = confirm;
    setConfirm(null);
    if (!action) return;

    if (action.type === "complete") {
      const result = completeJob(action.id, user.id);
      if (result.ok) toast.success(t("employer.toast.completed"));
      else toast.error(t("employer.toast.error"));
      return;
    }

    const decision = action.type === "accept" ? "accepted" : "rejected";
    const result = decideRequest(action.id, decision, user.id);

    if (!result.ok) {
      if (result.error === "jobTaken") toast.error(t("employer.toast.jobTaken"));
      else if (result.error === "storage") toast.error(t("employer.toast.storage"));
      else toast.error(t("employer.toast.error"));
      return;
    }

    if (decision === "accepted") {
      toast.success(t("employer.toast.accepted"));
      selectTab("chats");
    } else {
      toast.success(t("employer.toast.rejected"));
    }
  };

  const items = lists[tab];

  const renderContent = () => {
    if (items.length === 0) {
      return (
        <div className={styles.empty}>
          <Inbox size={44} aria-hidden="true" />
          <h2>{t(`employer.empty.${tab}`)}</h2>
          {(tab === "projects" || tab === "active") && (
            <Link to={localePath("/create-project")} className="btn btn-primary">
              {t("employer.newProject")}
            </Link>
          )}
        </div>
      );
    }

    if (tab === "projects" || tab === "active") {
      return (
        <ul className={styles.list}>
          {items.map((job) => {
            const stats = requestStats[job.id] || { pending: 0, total: 0 };
            return (
              <li key={job.id}>
                <ProjectItem
                  job={job}
                  category={getCategoryById(job.categoryId)}
                  pendingCount={stats.pending}
                  totalCount={stats.total}
                  onComplete={askComplete}
                />
              </li>
            );
          })}
        </ul>
      );
    }

    if (tab === "chats") {
      return (
        <ul className={styles.list}>
          {items.map((conversation) => {
            const job = getJobById(conversation.jobId);
            const freelancer = usersById[conversation.freelancerId];
            const name = freelancer
              ? getFullName(freelancer, lang)
              : t("employer.request.unknownFreelancer");
            return (
              <li key={conversation.id}>
                <Link to={localePath(`/chat/${conversation.id}`)} className={styles.chat}>
                  <span className={styles.chatIcon}>
                    <MessagesSquare size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>{t("employer.chats.with", { name })}</strong>
                    <span>{job ? localized(job.title, lang) : t("employer.request.unknownProject")}</span>
                    <small>
                      {t("employer.chats.created", { date: formatDate(conversation.createdAt, lang) })}
                    </small>
                  </div>
                  <span className={styles.chatOpen}>{t("chat.openChat")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      );
    }

    return (
      <ul className={styles.list}>
        {items.map((request) => (
          <li key={request.id}>
            <RequestCard
              request={request}
              job={getJobById(request.jobId)}
              freelancer={usersById[request.freelancerId]}
              onAccept={askAccept}
              onReject={askReject}
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      <PageHeader title={t("employer.title")} subtitle={t("employer.subtitle")} />

      <section className="section">
        <div className="container">
          <div className={styles.toolbar}>
            <div className={styles.tabs} role="group" aria-label={t("employer.tabsLabel")}>
              {TABS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`${styles.tab} ${tab === key ? styles.activeTab : ""}`}
                  aria-pressed={tab === key}
                  onClick={() => selectTab(key)}
                >
                  {t(`employer.tabs.${key}`)}
                  <span className={styles.count}>{formatNumber(lists[key].length, lang)}</span>
                </button>
              ))}
            </div>
            <Link to={localePath("/create-project")} className="btn btn-accent">
              <Plus size={18} aria-hidden="true" />
              {t("employer.newProject")}
            </Link>
          </div>

          {renderContent()}
        </div>
      </section>

      {confirm && (
        <ConfirmModal
          title={confirm.title}
          message={confirm.message}
          danger={confirm.danger}
          confirmLabel={t("employer.confirm.yes")}
          cancelLabel={t("employer.confirm.no")}
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  );
}