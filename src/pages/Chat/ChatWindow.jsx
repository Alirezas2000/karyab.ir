import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Send, ShieldAlert } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import AgreementBar from "./AgreementBar.jsx";
import { MESSAGE_MAX, chatService } from "../../services/chatService.js";
import { findSensitive } from "../../utils/chatFilter.js";
import { formatDate, formatNumber, formatTime, localized } from "../../utils/format.js";
import { getDisplayName } from "../../utils/user.js";
import styles from "./ChatWindow.module.css";

export default function ChatWindow({
  conversation,
  messages,
  user,
  usersById,
  job,
  defaultAmount,
  onChanged,
}) {
  const { t, lang, dir, localePath } = useLanguage();
  const toast = useToast();
  const [text, setText] = useState("");
  const listRef = useRef(null);
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  const otherId =
    conversation.employerId === user.id ? conversation.freelancerId : conversation.employerId;
  const other = usersById[otherId];
  const otherName = other ? getDisplayName(other, lang) : t("chat.unknownUser");
  const nameOf = (id) => (id === user.id ? t("chat.you") : otherName);

  const flags = useMemo(() => findSensitive(text), [text]);
  const blocked = flags.length > 0;
  const canSend = text.trim().length > 0 && !blocked;

  useEffect(() => {
    const box = listRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages.length]);

  const submit = () => {
    const clean = text.trim();
    if (!clean) return;
    if (findSensitive(clean).length > 0) {
      toast.error(t("chat.blockedToast"));
      return;
    }
    const message = chatService.add({
      conversationId: conversation.id,
      senderId: user.id,
      text: clean,
    });
    if (!message) {
      toast.error(t("chat.storageError"));
      return;
    }
    setText("");
    onChanged();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit();
  };

  const handleKeyDown = (e) => {
    // Enter ارسال می‌کند و Shift+Enter خط جدید می‌سازد (در زمان تایپ با IME نادیده گرفته می‌شود)
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const separator = lang === "fa" ? "، " : ", ";
  let lastDay = "";

  return (
    <div className={styles.window}>
      <header className={styles.header}>
        <Link to={localePath("/chat")} className={styles.back} aria-label={t("chat.back")}>
          <BackIcon size={20} aria-hidden="true" />
        </Link>
        <span className={styles.avatar}>
          {other?.avatar ? <img src={other.avatar} alt="" /> : otherName.charAt(0)}
        </span>
        <div className={styles.title}>
          <strong>{otherName}</strong>
          {job ? (
            <Link to={localePath(`/jobs/${job.id}`)}>{localized(job.title, lang)}</Link>
          ) : (
            <span>{t("employer.request.unknownProject")}</span>
          )}
        </div>
      </header>

      <AgreementBar
        conversation={conversation}
        user={user}
        otherName={otherName}
        defaultAmount={defaultAmount}
        onChanged={onChanged}
      />

      <div className={styles.messages} ref={listRef} role="log" aria-live="polite">
        {messages.length === 0 && <p className={styles.noMessages}>{t("chat.noMessages")}</p>}

        {messages.map((message) => {
          const dayKey = new Date(message.createdAt).toDateString();
          const showDay = dayKey !== lastDay;
          lastDay = dayKey;

          return (
            <Fragment key={message.id}>
              {showDay && (
                <div className={styles.day}>
                  <span>{formatDate(message.createdAt, lang)}</span>
                </div>
              )}

              {message.type === "system" ? (
                <div className={styles.event}>
                  {t(`chat.events.${message.event}`, {
                    name: nameOf(message.actorId),
                    amount: formatNumber(message.amount || 0, lang),
                  })}
                </div>
              ) : (
                <div
                  className={`${styles.bubble} ${
                    message.senderId === user.id ? styles.mine : styles.theirs
                  }`}
                >
                  <p>{message.text}</p>
                  <time dateTime={message.createdAt}>{formatTime(message.createdAt, lang)}</time>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      <form className={styles.composer} onSubmit={handleSubmit}>
        <p className={styles.safety}>
          <ShieldAlert size={16} aria-hidden="true" />
          <span>{t("chat.safetyNote")}</span>
        </p>

        {blocked && (
          <div className={styles.blocked} role="alert">
            <strong>{t("chat.blockedTitle")}</strong>
            <span>
              {t("chat.blockedText", {
                items: flags.map((flag) => t(`chat.flag.${flag}`)).join(separator),
              })}
            </span>
          </div>
        )}

        <div className={styles.inputRow}>
          <label className="sr-only" htmlFor="chat-input">
            {t("chat.messageLabel")}
          </label>
          <textarea
            id="chat-input"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("chat.placeholder")}
            maxLength={MESSAGE_MAX}
            className={`${styles.input} ${blocked ? styles.invalid : ""}`}
            aria-invalid={blocked ? "true" : "false"}
          />
          <button type="submit" className="btn btn-primary" disabled={!canSend}>
            <Send size={18} aria-hidden="true" />
            {t("chat.send")}
          </button>
        </div>
      </form>
    </div>
  );
}