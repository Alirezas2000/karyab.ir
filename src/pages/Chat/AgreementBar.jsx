import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import FormField from "../../components/Form/FormField.jsx";
import { chatService } from "../../services/chatService.js";
import { conversationService } from "../../services/conversationService.js";
import { formatNumber } from "../../utils/format.js";
import { parseNumber } from "../../utils/numbers.js";
import styles from "./AgreementBar.module.css";

const AMOUNT_MIN = 100000;
const AMOUNT_MAX = 1000000000;

export default function AgreementBar({ conversation, user, otherName, defaultAmount, onChanged }) {
  const { t, lang, localePath } = useLanguage();
  const toast = useToast();

  const agreement = conversation.agreement || { status: "none" };
  const status = agreement.status || "none";
  const mine = agreement.proposedBy === user.id;

  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState(String(agreement.amount || defaultAmount || ""));
  const [tried, setTried] = useState(false);

  const value = parseNumber(amount);
  let error;
  if (tried) {
    if (!amount.trim()) error = t("validation.required");
    else if (Number.isNaN(value)) error = t("validation.number");
    else if (value < AMOUNT_MIN || value > AMOUNT_MAX) {
      error = t("validation.range", {
        min: formatNumber(AMOUNT_MIN, lang),
        max: formatNumber(AMOUNT_MAX, lang),
      });
    }
  }

  const apply = (next, event, eventAmount, toastKey) => {
    const updated = conversationService.update(conversation.id, { agreement: next });
    if (!updated) {
      toast.error(t("chat.storageError"));
      return false;
    }
    chatService.addEvent({
      conversationId: conversation.id,
      actorId: user.id,
      event,
      amount: eventAmount,
    });
    toast.success(t(toastKey));
    onChanged();
    return true;
  };

  const handlePropose = (e) => {
    e.preventDefault();
    setTried(true);
    if (!amount.trim() || Number.isNaN(value) || value < AMOUNT_MIN || value > AMOUNT_MAX) return;

    const ok = apply(
      { status: "proposed", amount: value, proposedBy: user.id, updatedAt: new Date().toISOString() },
      "proposed",
      value,
      "chat.toast.proposed"
    );
    if (ok) {
      setShowForm(false);
      setTried(false);
    }
  };

  const handleAccept = () => {
    // وضعیت تازه از حافظه خوانده می‌شود تا روی داده قدیمی تصمیم گرفته نشود
    const fresh = conversationService.getById(conversation.id)?.agreement;
    if (!fresh || fresh.status !== "proposed" || fresh.proposedBy === user.id) {
      toast.error(t("chat.toast.error"));
      onChanged();
      return;
    }
    apply(
      { ...fresh, status: "agreed", agreedAt: new Date().toISOString() },
      "accepted",
      fresh.amount,
      "chat.toast.accepted"
    );
  };

  const handleDecline = () => apply({ status: "none" }, "declined", agreement.amount, "chat.toast.declined");
  const handleWithdraw = () => apply({ status: "none" }, "withdrawn", agreement.amount, "chat.toast.withdrawn");

  return (
    <div className={styles.wrap}>
      <div className={styles.bar}>
        <div className={styles.summary}>
          <span className={`${styles.pill} ${styles[status]}`}>
            {t(`chat.agreement.status.${status}`)}
          </span>
          {status !== "none" && (
            <strong>
              {formatNumber(agreement.amount, lang)} {t("common.toman")}
            </strong>
          )}
          {status === "proposed" && (
            <span className={styles.by}>
              {mine ? t("chat.agreement.byMe") : t("chat.agreement.byOther", { name: otherName })}
            </span>
          )}
          {status === "none" && <span className={styles.by}>{t("chat.agreement.noneText")}</span>}
          {status === "agreed" && <span className={styles.by}>{t("chat.agreement.agreedText")}</span>}
        </div>

        <div className={styles.actions}>
          {status === "agreed" ? (
            <Link to={localePath(`/prepayment/${conversation.id}`)} className="btn btn-accent">
              {t("chat.agreement.viewPrepayment")}
            </Link>
          ) : (
            <>
              {status === "proposed" && !mine && (
                <>
                  <button type="button" className="btn btn-primary" onClick={handleAccept}>
                    <Check size={16} aria-hidden="true" />
                    {t("chat.agreement.accept")}
                  </button>
                  <button type="button" className={`btn ${styles.decline}`} onClick={handleDecline}>
                    <X size={16} aria-hidden="true" />
                    {t("chat.agreement.decline")}
                  </button>
                </>
              )}
              {status === "proposed" && mine && (
                <button type="button" className="btn btn-outline" onClick={handleWithdraw}>
                  {t("chat.agreement.withdraw")}
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowForm((v) => !v)}
                aria-expanded={showForm}
              >
                {status === "none" ? t("chat.agreement.propose") : t("chat.agreement.proposeNew")}
              </button>
            </>
          )}
        </div>
      </div>

      {showForm && status !== "agreed" && (
        <form className={styles.form} onSubmit={handlePropose} noValidate>
          <FormField
            id="agreement-amount"
            label={t("chat.agreement.amount")}
            ltr
            inputMode="numeric"
            value={amount}
            onChange={setAmount}
            error={error}
            hint={
              Number.isNaN(value)
                ? undefined
                : `${formatNumber(value, lang)} ${t("common.toman")}`
            }
          />
          <div className={styles.formActions}>
            <button type="submit" className="btn btn-primary">
              {t("chat.agreement.submit")}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>
              {t("chat.agreement.cancel")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}