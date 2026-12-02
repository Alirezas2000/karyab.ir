import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import Modal from "../../components/Modal/Modal.jsx";
import FormField from "../../components/Form/FormField.jsx";
import { getQuota } from "../../utils/quota.js";
import { parseNumber } from "../../utils/numbers.js";
import { formatNumber, localized } from "../../utils/format.js";
import styles from "./ApplyModal.module.css";

const DURATION_RANGE = [1, 365];
const PRICE_RANGE = [100000, 1000000000];
const MESSAGE_MIN = 20;
const MESSAGE_MAX = 1000;

function validate(values, price, duration) {
  const errors = {};
  const message = values.message.trim();

  if (!values.price.trim()) errors.price = { key: "validation.required" };
  else if (Number.isNaN(price)) errors.price = { key: "validation.number" };
  else if (price < PRICE_RANGE[0] || price > PRICE_RANGE[1]) {
    errors.price = {
      key: "validation.range",
      params: { min: PRICE_RANGE[0], max: PRICE_RANGE[1] },
    };
  }

  if (!values.durationDays.trim()) errors.durationDays = { key: "validation.required" };
  else if (Number.isNaN(duration)) errors.durationDays = { key: "validation.number" };
  else if (duration < DURATION_RANGE[0] || duration > DURATION_RANGE[1]) {
    errors.durationDays = {
      key: "validation.range",
      params: { min: DURATION_RANGE[0], max: DURATION_RANGE[1] },
    };
  }

  if (!message) errors.message = { key: "validation.required" };
  else if (message.length < MESSAGE_MIN) {
    errors.message = { key: "validation.minLength", params: { min: MESSAGE_MIN } };
  }

  return errors;
}

export default function ApplyModal({ job, onClose }) {
  const { t, lang, localePath } = useLanguage();
  const { user } = useAuth();
  const { requests, sendRequest } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    price: String(job.price),
    durationDays: String(job.durationDays),
    message: "",
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const price = parseNumber(values.price);
  const duration = parseNumber(values.durationDays);
  const quota = getQuota(user, requests);

  const errors = useMemo(() => validate(values, price, duration), [values, price, duration]);
  const effectiveTouched = useMemo(
    () =>
      submitted ? Object.fromEntries(Object.keys(errors).map((key) => [key, true])) : touched,
    [submitted, touched, errors]
  );
  const errorText = useErrorText(errors, effectiveTouched);

  const setField = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));
  const touch = (name) => () => setTouched((tc) => ({ ...tc, [name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      setSubmitted(true);
      toast.error(t("proposals.modal.fixErrors"));
      return;
    }

    const result = sendRequest({
      job,
      freelancer: user,
      price,
      durationDays: duration,
      message: values.message.trim(),
    });

    if (!result.ok) {
      if (result.error === "quota") {
        toast.error(t("proposals.quotaEnded"));
        onClose();
        navigate(localePath("/pricing"));
      } else if (result.error === "duplicate") {
        toast.error(t("proposals.duplicate"));
        onClose();
      }
      if (!result.ok) {
  if (result.error === "quota") {
    toast.error(t("proposals.quotaEnded"));
    onClose();
    navigate(localePath("/pricing"));
  } else if (result.error === "duplicate") {
    toast.error(t("proposals.duplicate"));
    onClose();
  } else if (result.error === "closed") {
    toast.error(t("employer.jobClosed"));
    onClose();
  } else {
    toast.error(t("proposals.storageError"));
  }
  return;
}
      else {
        toast.error(t("proposals.storageError"));
      }
      return;
    }

    toast.success(t("proposals.sent"));
    onClose();
  };

  return (
    <Modal title={t("proposals.modal.title")} onClose={onClose}>
      <p className={styles.project}>
        <span>{t("proposals.modal.project")}</span>
        <strong>{localized(job.title, lang)}</strong>
      </p>
      <p className={styles.quota}>
        {t("proposals.modal.quotaInfo", { count: formatNumber(quota.remaining, lang) })}
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.row}>
          <FormField
            id="apply-price"
            label={t("proposals.modal.price")}
            ltr
            inputMode="numeric"
            value={values.price}
            onChange={setField("price")}
            onBlur={touch("price")}
            error={errorText("price")}
            hint={
              Number.isNaN(price)
                ? undefined
                : `${formatNumber(price, lang)} ${t("common.toman")}`
            }
          />
          <FormField
            id="apply-duration"
            label={t("proposals.modal.duration")}
            ltr
            inputMode="numeric"
            value={values.durationDays}
            onChange={setField("durationDays")}
            onBlur={touch("durationDays")}
            error={errorText("durationDays")}
          />
        </div>

        <FormField
          id="apply-message"
          as="textarea"
          rows={5}
          label={t("proposals.modal.message")}
          value={values.message}
          onChange={setField("message")}
          onBlur={touch("message")}
          error={errorText("message")}
          placeholder={t("proposals.modal.messagePlaceholder")}
          maxLength={MESSAGE_MAX}
          hint={`${formatNumber(values.message.length, lang)} / ${formatNumber(MESSAGE_MAX, lang)}`}
        />

        <p className={styles.note}>{t("proposals.modal.safetyNote")}</p>

        <div className={styles.actions}>
          <button type="submit" className="btn btn-primary">
            <Send size={18} aria-hidden="true" />
            {t("proposals.modal.submit")}
          </button>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            {t("proposals.modal.cancel")}
          </button>
        </div>
      </form>
    </Modal>
  );
}