import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useData } from "../../../contexts/DataContext.jsx";
import SectionTitle from "../../../components/SectionTitle/SectionTitle.jsx";
import JobCard from "../../../components/JobCard/JobCard.jsx";
import { getRecommendedJobs } from "../../../utils/matching.js";
import { isFreelancerProfileComplete } from "../../../utils/freelancer.js";
import styles from "./Suggested.module.css";

export default function Suggested() {
  const { t, localePath } = useLanguage();
  const { user } = useAuth();
  const { jobs } = useData();

  const isFreelancer = user?.role === "freelancer";
  const complete = isFreelancerProfileComplete(user);

  const { list, personalized } = useMemo(() => {
    if (isFreelancer && complete) {
      const recommended = getRecommendedJobs(jobs, user, 3);
      if (recommended.length > 0) return { list: recommended, personalized: true };
    }
    const top = [...jobs].sort((a, b) => b.price - a.price).slice(0, 3);
    return { list: top, personalized: false };
  }, [jobs, user, isFreelancer, complete]);

  if (list.length === 0) return null;

  return (
    <section className="section">
      <div className="container">
        <SectionTitle
          title={personalized ? t("freelancer.suggested.forYouTitle") : t("suggested.title")}
          subtitle={
            personalized ? t("freelancer.suggested.forYouSubtitle") : t("suggested.subtitle")
          }
        />

        {isFreelancer && !complete && (
          <div className={styles.notice}>
            <p>{t("freelancer.suggested.completePrompt")}</p>
            <Link to={localePath("/complete-profile")} className="btn btn-accent">
              {t("freelancer.suggested.completeButton")}
            </Link>
          </div>
        )}

        <div className={styles.grid}>
          {list.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </div>
    </section>
  );
}