import { useMemo, useState } from "react";
import { Info, Send } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import FormField from "../../components/Form/FormField.jsx";
import { messageService } from "../../services/dataService.js";
import { isEmail } from "../../utils/validators.js";
import { formatNumber } from "../../utils/format.js";
import styles from "./Contact.module.css";

const EMPTY = { name: "", email: "", subject: "", message: "" };
const MESSAGE_MAX = 1000;

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) errors.name = { key: "validation.required" };
  else if (name.length < 3) errors.name = { key: "validation.minLength", params: { min: 3 } };

  if (!values.email.trim()) errors.email = { key: "validation.required" };
  else if (!isEmail(values.email)) errors.email = { key: "validation.email" };

  if (!subject) errors.subject = { key: "validation.required" };
  else if (subject.length < 3) errors.subject = { key: "validation.minLength", params: { min: 3 } };

  if (!message) errors.message = { key: "validation.required" };
  else if (message.length < 10) errors.message = { key: "validation.minLength", params: { min: 10 } };

  return errors;
}

export default function Contact() {
  const { t, lang } = useLanguage();
  const toast = useToast();
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validate(values), [values]);

  const setField = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));
  const touch = (name) => () => setTouched((tc) => ({ ...tc, [name]: true }));

  const errorText = (name) => {
    const err = errors[name];
    if (!err || !touched[name]) return undefined;
    const params = Object.fromEntries(
      Object.entries(err.params || {}).map(([k, v]) => [k, formatNumber(v, lang)])
    );
    return t(err.key, params);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      setTouched({ name: true, email: true, subject: true, message: true });
      toast.error(t("contact.fixErrors"));
      return;
    }
    messageService.add({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim().slice(0, MESSAGE_MAX),
    });
    setValues(EMPTY);
    setTouched({});
    toast.success(t("contact.success"));
  };

  return (
    <>
      <PageHeader title={t("contact.title")} subtitle={t("contact.subtitle")} />

      <section className="section">
        <div className={`container ${styles.layout}`}>
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.row}>
              <FormField
                id="name"
                label={t("contact.name")}
                value={values.name}
                onChange={setField("name")}
                onBlur={touch("name")}
                error={errorText("name")}
                autoComplete="name"
              />
              <FormField
                id="email"
                type="email"
                ltr
                label={t("contact.email")}
                value={values.email}
                onChange={setField("email")}
                onBlur={touch("email")}
                error={errorText("email")}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </div>

            <FormField
              id="subject"
              label={t("contact.subject")}
              value={values.subject}
              onChange={setField("subject")}
              onBlur={touch("subject")}
              error={errorText("subject")}
            />

            <FormField
              id="message"
              as="textarea"
              label={t("contact.message")}
              value={values.message}
              onChange={setField("message")}
              onBlur={touch("message")}
              error={errorText("message")}
              maxLength={MESSAGE_MAX}
              hint={`${formatNumber(values.message.length, lang)} / ${formatNumber(
                MESSAGE_MAX,
                lang
              )}`}
            />

            <button type="submit" className="btn btn-primary">
              <Send size={18} aria-hidden="true" />
              {t("contact.send")}
            </button>
          </form>

          <aside className={styles.info}>
            <span className={styles.infoIcon}>
              <Info size={24} aria-hidden="true" />
            </span>
            <h2>{t("contact.infoTitle")}</h2>
            <p>{t("contact.infoText")}</p>
            <p className={styles.warn}>{t("contact.sensitiveWarning")}</p>
          </aside>
        </div>
      </section>
    </>
  );
}