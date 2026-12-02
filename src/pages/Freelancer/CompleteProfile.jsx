import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useErrorText } from "../../hooks/useErrorText.js";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import FormField from "../../components/Form/FormField.jsx";
import FormSelect from "../../components/Form/FormSelect.jsx";
import AvatarUpload from "../../components/AvatarUpload/AvatarUpload.jsx";
import ResumeUpload from "../../components/ResumeUpload/ResumeUpload.jsx";
import { formatNumber, localized } from "../../utils/format.js";
import { getInitial } from "../../utils/user.js";
import { isFreelancerProfileComplete, parseSkills } from "../../utils/freelancer.js";
import styles from "./CompleteProfile.module.css";

const MAX_EXPERIENCE = 5;
const SKILLS_MAX = 10;
const SKILL_LENGTH_MAX = 30;
const TITLE_MAX = 60;
const BIO_MAX = 600;

function validate(values, skills, experience) {
  const errors = {};
  const title = values.title.trim();
  const bio = values.bio.trim();

  if (!title) errors.title = { key: "validation.required" };
  else if (title.length < 3) errors.title = { key: "validation.minLength", params: { min: 3 } };

  if (!values.categoryId) errors.categoryId = { key: "validation.required" };

  if (skills.length === 0) errors.skills = { key: "validation.required" };
  else if (skills.length > SKILLS_MAX) {
    errors.skills = { key: "freelancer.complete.skillsMax", params: { max: SKILLS_MAX } };
  } else if (skills.some((s) => s.length > SKILL_LENGTH_MAX)) {
    errors.skills = { key: "freelancer.complete.skillLong", params: { max: SKILL_LENGTH_MAX } };
  }

  if (!bio) errors.bio = { key: "validation.required" };
  else if (bio.length < 20) errors.bio = { key: "validation.minLength", params: { min: 20 } };

  experience.forEach((row) => {
    const role = row.role.trim();
    const place = row.place.trim();
    if (!role) errors[`exp_${row.id}_role`] = { key: "validation.required" };
    else if (role.length < 2) {
      errors[`exp_${row.id}_role`] = { key: "validation.minLength", params: { min: 2 } };
    }
    if (!place) errors[`exp_${row.id}_place`] = { key: "validation.required" };
    else if (place.length < 2) {
      errors[`exp_${row.id}_place`] = { key: "validation.minLength", params: { min: 2 } };
    }
  });

  return errors;
}

export default function CompleteProfile() {
  const { t, lang, localePath } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { categories } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [isEdit] = useState(() => isFreelancerProfileComplete(user));
  const idRef = useRef(0);
  const newRow = (row = {}) => {
    idRef.current += 1;
    return { role: "", place: "", years: "", ...row, id: idRef.current };
  };

  const [values, setValues] = useState(() => {
    const skillList = localized(user.skills, lang);
    return {
      title: String(localized(user.title, lang) || ""),
      categoryId: user.categoryId || "",
      bio: String(localized(user.bio, lang) || ""),
      skills: Array.isArray(skillList) ? skillList.join("، ") : "",
    };
  });
  const [experience, setExperience] = useState(() =>
    (Array.isArray(user.experience) ? user.experience : []).map((row) => newRow(row))
  );
  const [avatar, setAvatar] = useState(user.avatar || "");
  const [resume, setResume] = useState(user.resume || null);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const skills = useMemo(() => parseSkills(values.skills), [values.skills]);
  const errors = useMemo(() => validate(values, skills, experience), [values, skills, experience]);
  const effectiveTouched = useMemo(
    () =>
      submitted ? Object.fromEntries(Object.keys(errors).map((key) => [key, true])) : touched,
    [submitted, touched, errors]
  );
  const errorText = useErrorText(errors, effectiveTouched);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: c.id, label: localized(c.name, lang) })),
    [categories, lang]
  );

  const setField = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));
  const touch = (name) => () => setTouched((tc) => ({ ...tc, [name]: true }));

  const addRow = () => {
    if (experience.length >= MAX_EXPERIENCE) return;
    setExperience((list) => [...list, newRow()]);
  };
  const removeRow = (id) => setExperience((list) => list.filter((row) => row.id !== id));
  const setRowField = (id, name) => (value) =>
    setExperience((list) => list.map((row) => (row.id === id ? { ...row, [name]: value } : row)));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      setSubmitted(true);
      toast.error(t("freelancer.complete.fixErrors"));
      return;
    }

    const title = values.title.trim();
    const bio = values.bio.trim();

    const result = updateProfile({
      title: { fa: title, en: title },
      categoryId: values.categoryId,
      skills: { fa: skills, en: skills },
      bio: { fa: bio, en: bio },
      experience: experience.map((row) => ({
        role: row.role.trim(),
        place: row.place.trim(),
        years: row.years.trim(),
      })),
      avatar: avatar || null,
      resume: resume || null,
    });

    if (!result.ok) {
      toast.error(t("freelancer.storageError"));
      return;
    }

    toast.success(t("freelancer.complete.success"));
    navigate(localePath("/home"));
  };

  return (
    <>
      <PageHeader
        title={t(isEdit ? "freelancer.complete.titleEdit" : "freelancer.complete.title")}
        subtitle={t("freelancer.complete.subtitle")}
      />

      <section className="section">
        <div className="container">
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <fieldset className={styles.block}>
              <legend className={styles.legend}>{t("freelancer.complete.sectionPhoto")}</legend>
              <AvatarUpload value={avatar} initial={getInitial(user, lang)} onChange={setAvatar} />
            </fieldset>

            <fieldset className={styles.block}>
              <legend className={styles.legend}>{t("freelancer.complete.sectionPro")}</legend>

              <FormField
                id="title"
                label={t("freelancer.complete.specialty")}
                value={values.title}
                onChange={setField("title")}
                onBlur={touch("title")}
                error={errorText("title")}
                placeholder={t("freelancer.complete.specialtyPlaceholder")}
                maxLength={TITLE_MAX}
              />

              <FormSelect
                id="categoryId"
                label={t("freelancer.complete.category")}
                value={values.categoryId}
                onChange={setField("categoryId")}
                onBlur={touch("categoryId")}
                error={errorText("categoryId")}
                options={categoryOptions}
                placeholder={t("freelancer.complete.categoryPlaceholder")}
              />

              <div>
                <FormField
                  id="skills"
                  label={t("freelancer.complete.skills")}
                  value={values.skills}
                  onChange={setField("skills")}
                  onBlur={touch("skills")}
                  error={errorText("skills")}
                  hint={t("freelancer.complete.skillsHint")}
                />
                {skills.length > 0 && (
                  <ul className={styles.chips} aria-label={t("freelancer.complete.skills")}>
                    {skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                )}
              </div>

              <FormField
                id="bio"
                as="textarea"
                rows={5}
                label={t("freelancer.complete.bio")}
                value={values.bio}
                onChange={setField("bio")}
                onBlur={touch("bio")}
                error={errorText("bio")}
                placeholder={t("freelancer.complete.bioPlaceholder")}
                maxLength={BIO_MAX}
                hint={`${formatNumber(values.bio.length, lang)} / ${formatNumber(BIO_MAX, lang)}`}
              />
            </fieldset>

            <fieldset className={styles.block}>
              <legend className={styles.legend}>
                {t("freelancer.complete.sectionExperience")}
              </legend>
              <p className={styles.hint}>
                {t("freelancer.complete.experienceHint", { max: formatNumber(MAX_EXPERIENCE, lang) })}
              </p>

              {experience.map((row, index) => {
                const number = formatNumber(index + 1, lang);
                return (
                  <div key={row.id} className={styles.expRow}>
                    <div className={styles.expHead}>
                      <strong>{t("freelancer.complete.experienceItem", { number })}</strong>
                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => removeRow(row.id)}
                        aria-label={t("freelancer.complete.removeExperience", { number })}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                    <div className={styles.row}>
                      <FormField
                        id={`exp-${row.id}-role`}
                        label={t("freelancer.complete.expRole")}
                        value={row.role}
                        onChange={setRowField(row.id, "role")}
                        onBlur={touch(`exp_${row.id}_role`)}
                        error={errorText(`exp_${row.id}_role`)}
                        maxLength={60}
                      />
                      <FormField
                        id={`exp-${row.id}-place`}
                        label={t("freelancer.complete.expPlace")}
                        value={row.place}
                        onChange={setRowField(row.id, "place")}
                        onBlur={touch(`exp_${row.id}_place`)}
                        error={errorText(`exp_${row.id}_place`)}
                        maxLength={60}
                      />
                    </div>
                    <FormField
                      id={`exp-${row.id}-years`}
                      label={t("freelancer.complete.expYears")}
                      value={row.years}
                      onChange={setRowField(row.id, "years")}
                      placeholder={t("freelancer.complete.expYearsPlaceholder")}
                      maxLength={30}
                    />
                  </div>
                );
              })}

              <button
                type="button"
                className="btn btn-outline"
                onClick={addRow}
                disabled={experience.length >= MAX_EXPERIENCE}
              >
                <Plus size={18} aria-hidden="true" />
                {t("freelancer.complete.addExperience")}
              </button>
            </fieldset>

            <fieldset className={styles.block}>
              <legend className={styles.legend}>{t("freelancer.complete.sectionResume")}</legend>
              <ResumeUpload value={resume} onChange={setResume} />
            </fieldset>

            <p className={styles.note}>{t("freelancer.complete.demoNote")}</p>

            <div className={styles.actions}>
              <button type="submit" className="btn btn-primary">
                {t(isEdit ? "freelancer.complete.submitEdit" : "freelancer.complete.submit")}
              </button>
              {!isEdit && (
                <Link to={localePath("/home")} className="btn btn-outline">
                  {t("freelancer.complete.skip")}
                </Link>
              )}
            </div>
          </form>
        </div>
      </section>
    </>
  );
}