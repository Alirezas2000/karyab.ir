import { Link } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { formatDate, formatTime, isToday, localized } from "../../utils/format.js";
import { getDisplayName } from "../../utils/user.js";
import styles from "./ConversationList.module.css";

export default function ConversationList({ items, usersById, userId, activeId, getJobById }) {
  const { t, lang, localePath } = useLanguage();

  return (
    <aside className={styles.list} aria-label={t("chat.listTitle")}>
      <h2 className={styles.heading}>{t("chat.listTitle")}</h2>

      {items.length === 0 ? (
        <p className={styles.empty}>{t("chat.emptyList")}</p>
      ) : (
        <ul className={styles.items}>
          {items.map(({ conversation, last }) => {
            const otherId =
              conversation.employerId === userId ? conversation.freelancerId : conversation.employerId;
            const other = usersById[otherId];
            const name = other ? getDisplayName(other, lang) : t("chat.unknownUser");
            const job = getJobById(conversation.jobId);
            const when = last?.createdAt || conversation.createdAt;
            const preview = !last
              ? t("chat.noPreview")
              : last.type === "system"
              ? t("chat.systemPreview")
              : last.text;

            return (
              <li key={conversation.id}>
                <Link
                  to={localePath(`/chat/${conversation.id}`)}
                  className={`${styles.item} ${
                    String(activeId) === String(conversation.id) ? styles.active : ""
                  }`}
                >
                  <span className={styles.avatar}>
                    {other?.avatar ? <img src={other.avatar} alt="" /> : name.charAt(0)}
                  </span>
                  <span className={styles.body}>
                    <span className={styles.row}>
                      <strong className={styles.name}>{name}</strong>
                      <time className={styles.time} dateTime={when}>
                        {isToday(when) ? formatTime(when, lang) : formatDate(when, lang)}
                      </time>
                    </span>
                    <span className={styles.project}>
                      {job ? localized(job.title, lang) : t("employer.request.unknownProject")}
                    </span>
                    <span className={styles.preview}>{preview}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}