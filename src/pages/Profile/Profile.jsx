import { Link } from "react-router-dom";
import { Building2, CalendarDays, Download, Pencil, Phone } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useData } from "../../contexts/DataContext.jsx";
import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import { formatDate, localized } from "../../utils/format.js";
import { getFullName, getInitial } from "../../utils/user.js";
import { isFreelancerProfileComplete } from "../../utils/freelancer.js";
import styles from "./Profile.module.css";

export default function Profile() {
  const { t, lang, localePath } = useLanguage();
  const { user } = useAuth();
  const { getCategoryById } = useData();
  if (!user) return null;

  const isFreelancer = user.role === "freelancer";
  const complete = isFreelancerProfileComplete(user);
  const company = localized(user.companyName, lang);
  const category = getCategoryById(user.categoryId);
  const skillList = localized(user.skills, lang);
  const skills = Array.isArray(skillList) ? skillList : [];
  const experience = Array.isArray(user.experience) ? user.experience : [];

  return (
    <>
      <PageHeader title={t("profile.title")} />
      <section className="section">
        <div className="container">
          <div className={styles.card}>
            <span className={styles.avatar}>
              {user.avatar ? <img src={user.avatar} alt="" /> : getInitial(user, lang)}
            </span>
            <h2 className={styles.name}>{getFullName(user, lang)}</h2>
            <span className={styles.role}>{t(`roles.${user.role}`)}</span>

            <dl className={styles.list}>
              <div>
                <dt>
                  <Phone size={18} aria-hidden="true" />
                  {t("profile.phone")}
                </dt>
                <dd>
                  <bdi dir="ltr">{user.phone}</bdi>
                </dd>
              </div>
              {company && (
                <div>
                  <dt>
                    <Building2 size={18} aria-hidden="true" />
                    {t("profile.company")}
                  </dt>
                  <dd>{company}</dd>
                </div>
              )}
              {user.createdAt && (
                <div>
                  <dt>
                    <CalendarDays size={18} aria-hidden="true" />
                    {t("profile.memberSince")}
                  </dt>
                  <dd>{formatDate(user.createdAt, lang)}</dd>
                </div>
              )}
            </dl>

            {isFreelancer && (
              <div className={styles.pro}>
                <h3>{t("freelancer.profile.sectionTitle")}</h3>

                {complete ? (
                  <>
                    <div className={styles.block}>
                      <h4>{t("freelancer.profile.specialty")}</h4>
                      <p>{localized(user.title, lang)}</p>
                    </div>
                    <div className={styles.block}>
                      <h4>{t("freelancer.profile.category")}</h4>
                      <p>{localized(category?.name, lang)}</p>
                    </div>
                    <div className={styles.block}>
                      <h4>{t("freelancer.profile.skills")}</h4>
                      <ul className={styles.chips}>
                        {skills.map((skill) => (
                          <li key={skill}>{skill}</li>
                        ))}
                      </ul>
                    </div>
                    <div className={styles.block}>
                      <h4>{t("freelancer.profile.about")}</h4>
                      <p>{localized(user.bio, lang)}</p>
                    </div>
                    <div className={styles.block}>
                      <h4>{t("freelancer.profile.experience")}</h4>
                      {experience.length === 0 ? (
                        <p className={styles.muted}>{t("freelancer.profile.noExperience")}</p>
                      ) : (
                        <ul className={styles.timeline}>
                          {experience.map((item, index) => (
                            <li key={`${item.role}-${index}`}>
                              <strong>{item.role}</strong>
                              <span>{item.place}</span>
                              {item.years && <small>{item.years}</small>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className={styles.block}>
                      <h4>{t("freelancer.profile.resume")}</h4>
                      {user.resume?.dataUrl ? (
                        <a
                          href={user.resume.dataUrl}
                          download={user.resume.name}
                          className={`btn btn-outline ${styles.download}`}
                        >
                          <Download size={18} aria-hidden="true" />
                          {t("freelancer.profile.downloadResume")}
                        </a>
                      ) : (
                        <p className={styles.muted}>{t("freelancer.profile.noResume")}</p>
                      )}
                    </div>
                  </>
                ) : (
                  <p className={styles.muted}>{t("freelancer.profile.incomplete")}</p>
                )}

                <Link to={localePath("/complete-profile")} className="btn btn-accent">
                  {complete ? t("freelancer.profile.editPro") : t("freelancer.profile.completeNow")}
                </Link>
              </div>
            )}

            <Link to={localePath("/edit-profile")} className="btn btn-primary">
              <Pencil size={18} aria-hidden="true" />
              {t("profile.edit")}
            </Link>
            <p className={styles.note}>{t("profile.demoNote")}</p>
          </div>
        </div>
      </section>
    </>
  );
}