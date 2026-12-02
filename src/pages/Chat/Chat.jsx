import { useCallback, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { MessagesSquare } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import ConversationList from "./ConversationList.jsx";
import ChatWindow from "./ChatWindow.jsx";
import { chatService } from "../../services/chatService.js";
import { conversationService } from "../../services/conversationService.js";
import { requestService, userService } from "../../services/dataService.js";
import styles from "./Chat.module.css";

export default function Chat() {
  const { id } = useParams();
  const { t, localePath } = useLanguage();
  const { user } = useAuth();
  const { getJobById } = useData();
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const usersById = useMemo(
    () => Object.fromEntries(userService.getAll().map((u) => [u.id, u])),
    []
  );

  const items = useMemo(() => {
    const allMessages = chatService.getAll();
    return conversationService
      .getAll()
      .filter((c) => c.employerId === user.id || c.freelancerId === user.id)
      .map((conversation) => {
        const list = allMessages.filter((m) => String(m.conversationId) === String(conversation.id));
        return { conversation, last: list[list.length - 1] || null };
      })
      .sort((a, b) =>
        String(b.last?.createdAt || b.conversation.createdAt).localeCompare(
          String(a.last?.createdAt || a.conversation.createdAt)
        )
      );
    // version تغییر می‌کند تا فهرست بعد از هر پیام یا توافق دوباره خوانده شود
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, version]);

  const messages = useMemo(
    () => (id ? chatService.getByConversation(id) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, version]
  );

  const active = id
    ? items.find((item) => String(item.conversation.id) === String(id)) || null
    : null;

  // گفتگوی ناموجود یا متعلق به دیگران
  if (id && !active) return <Navigate to={localePath("/chat")} replace />;

  const defaultAmount = active
    ? requestService.getById(active.conversation.requestId)?.price
    : undefined;

  return (
    <section className="section">
      <div className="container">
        <h1 className="sr-only">{t("chat.title")}</h1>
        <div className={`${styles.layout} ${active ? styles.hasActive : ""}`}>
          <ConversationList
            items={items}
            usersById={usersById}
            userId={user.id}
            activeId={active?.conversation.id}
            getJobById={getJobById}
          />

          {active ? (
            <ChatWindow
              key={active.conversation.id}
              conversation={active.conversation}
              messages={messages}
              user={user}
              usersById={usersById}
              job={getJobById(active.conversation.jobId)}
              defaultAmount={defaultAmount}
              onChanged={refresh}
            />
          ) : (
            <div className={styles.placeholder}>
              <MessagesSquare size={48} aria-hidden="true" />
              <p>{items.length === 0 ? t("chat.emptyList") : t("chat.selectPrompt")}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}