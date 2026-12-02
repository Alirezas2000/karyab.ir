import { Link } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";

export default function NotFound() {
  const { t, localePath } = useLanguage();
  return (
    <section className="container" style={{ paddingBlock: "72px", textAlign: "center" }}>
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.text")}</p>
      <Link to={localePath("/home")}>{t("notFound.back")}</Link>
    </section>
  );
}