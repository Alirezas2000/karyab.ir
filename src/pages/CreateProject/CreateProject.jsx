import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import FormField from "../../components/Form/FormField.jsx";
import FormSelect from "../../components/Form/FormSelect.jsx";
import { formatNumber, localized } from "../../utils/format.js";
import { toEnglishDigits } from "../../utils/validators.js";
import { getFullName } from "../../utils/user.js";
import styles from "./CreateProject.module.css";

const EMPTY = {
  title: "",
  categoryId: "",
  description: "",
  skills: "",
  durationDays: "",
  price: "",
};

const TITLE_MAX = 100;
const DESC_MAX = 1500;
const SKILLS_MAX = 10;
const SKILL_LENGTH_MAX = 30;
const DURATION_RANGE = [1, 365];
const PRICE_RANGE = [100000, 1000000000];

function parseSkills(text) {
  const list = text
    .split(/[,،\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return [...new Set(list)];
}

function parseNumber(text) {
  const clean = toEnglishDigits(text).replace(/[,٬،\s]/g, "");
  return /^\d+$/.test(clean) ? Number(clean) : NaN;
}

function validate(values, skills, duration, price) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();

  if (!title) errors.title = { key: "validation.required" };
  else if (title.length < 5) errors.title = { key: "validation.minLength", params: { min: 5 } };

  if (!values.categoryId) errors.categoryId = { key: "validation.required" };

  if (!description) errors.description = { key: "validation.required" };
  else if (description.length < 20) {
    errors.description = { key: "validation.minLength", params: { min: 20 } };
  }

  if (skills.length === 0) errors.skills = { key: "validation.required" };
  else if (skills.length > SKILLS_MAX) {
    errors.skills = { key: "createProject.skillsMax", params: { max: SKILLS_MAX } };
  } else if (skills.some((s) => s.length > SKILL_LENGTH_MAX)) {
    errors.skills = { key: "createProject.skillLong", params: { max: SKILL_LENGTH_MAX } };
  }

  if (!values.durationDays.trim()) errors.durationDays = { key: "validation.required" };
  else if (Number.isNaN(duration)) errors.durationDays = { key: "validation.number" };
  else if (duration < DURATION_RANGE[0] || duration > DURATION_RANGE[1]) {
    errors.durationDays = {
      key: "validation.range",
      params: { min: DURATION_RANGE[0], max: DURATION_RANGE[1] },
    };
  }

  if (!values.price.trim()) errors.price = { key: "validation.required" };
  else if (Number.isNaN(price)) errors.price = { key: "validation.number" };
  else if (price < PRICE_RANGE[0] || price > PRICE_RANGE[1]) {
    errors.price = {
      key: "validation.range",
      params: { min: PRICE_RANGE[0], max: PRICE_RANGE[1] },
    };
  }

  return errors;
}

export default function CreateProject() {
  const { t, lang, localePath } = useLanguage();
  const { user } = useAuth();
  const { categories, addJob } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});

  const skills = useMemo(() => parseSkills(values.skills), [values.skills]);
  const duration = parseNumber(values.durationDays);
  const price = parseNumber(values.price);

  const errors = useMemo(
    () => validate(values, skills, duration, price),
    [values, skills, duration, price]
  );
  const errorText = useErrorText(errors, touched);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: c.id, label: localized(c.name, lang) })),
    [categories, lang]
  );

  const setField = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));
  const touch = (name) => () => setTouched((tc) => ({ ...tc, [name]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      setTouched({
        title: true,
        categoryId: true,
        description: true,
        skills: true,
        durationDays: true,
        price: true,
      });
      toast.error(t("createProject.fixErrors"));
      return;
    }

    const title = values.title.trim();
    const description = values.description.trim();
    const company = user.companyName;
    const employerName = company
      ? { fa: localized(company, "fa"), en: localized(company, "en") }
      : { fa: getFullName(user, "fa"), en: getFullName(user, "en") };

    const created = addJob({
      categoryId: values.categoryId,
      employerId: user.id,
      employerName,
      title: { fa: title, en: title },
      description: { fa: description, en: description },
      skills: { fa: skills, en: skills },
      price,
      durationDays: duration,
    });

    toast.success(t("createProject.success"));
    navigate(localePath(`/jobs/${created.id}`));
  };

  return (
    <>
      <PageHeader title={t("createProject.title")} subtitle={t("createProject.subtitle")} />

      <section className="section">
        <div className="container">
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <FormField
              id="title"
              label={t("createProject.name")}
              value={values.title}
              onChange={setField("title")}
              onBlur={touch("title")}
              error={errorText("title")}
              placeholder={t("createProject.namePlaceholder")}
              maxLength={TITLE_MAX}
            />

            <FormSelect
              id="categoryId"
              label={t("createProject.category")}
              value={values.categoryId}
              onChange={setField("categoryId")}
              onBlur={touch("categoryId")}
              error={errorText("categoryId")}
              options={categoryOptions}
              placeholder={t("createProject.categoryPlaceholder")}
            />

            <FormField
              id="description"
              as="textarea"
              rows={6}
              label={t("createProject.description")}
              value={values.description}
              onChange={setField("description")}
              onBlur={touch("description")}
              error={errorText("description")}
              maxLength={DESC_MAX}
              hint={`${formatNumber(values.description.length, lang)} / ${formatNumber(
                DESC_MAX,
                lang
              )}`}
            />

            <div>
              <FormField
                id="skills"
                label={t("createProject.skills")}
                value={values.skills}
                onChange={setField("skills")}
                onBlur={touch("skills")}
                error={errorText("skills")}
                hint={t("createProject.skillsHint")}
              />
              {skills.length > 0 && (
                <ul className={styles.chips} aria-label={t("createProject.skills")}>
                  {skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className={styles.row}>
              <FormField
                id="durationDays"
                label={t("createProject.duration")}
                ltr
                inputMode="numeric"
                value={values.durationDays}
                onChange={setField("durationDays")}
                onBlur={touch("durationDays")}
                error={errorText("durationDays")}
                placeholder="30"
              />
              <FormField
                id="price"
                label={t("createProject.price")}
                ltr
                inputMode="numeric"
                value={values.price}
                onChange={setField("price")}
                onBlur={touch("price")}
                error={errorText("price")}
                placeholder="10000000"
                hint={
                  Number.isNaN(price)
                    ? undefined
                    : `${formatNumber(price, lang)} ${t("common.toman")}`
                }
              />
            </div>

            <p className={styles.note}>{t("createProject.demoNote")}</p>

            <button type="submit" className="btn btn-primary">
              <Send size={18} aria-hidden="true" />
              {t("createProject.submit")}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}