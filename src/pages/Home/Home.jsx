import { useCallback, useState } from "react";
import Hero from "./sections/Hero.jsx";
import Intro from "./sections/Intro.jsx";
import Categories from "./sections/Categories.jsx";
import LatestJobs from "./sections/LatestJobs.jsx";
import Suggested from "./sections/Suggested.jsx";
import Stats from "./sections/Stats.jsx";
import HowItWorks from "./sections/HowItWorks.jsx";
import Reviews from "./sections/Reviews.jsx";
import Cta from "./sections/Cta.jsx";

const DEFAULT_FILTERS = { query: "", categoryId: "", priceRange: "all", sort: "newest" };

function scrollToJobs() {
  document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function Home() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const update = useCallback((changes) => setFilters((f) => ({ ...f, ...changes })), []);
  const reset = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const selectCategory = useCallback(
    (categoryId) => {
      update({ categoryId });
      if (categoryId) scrollToJobs();
    },
    [update]
  );

  return (
    <>
      <Hero filters={filters} onChange={update} onSearch={scrollToJobs} />
      <Intro />
      <Categories activeId={filters.categoryId} onSelect={selectCategory} />
      <LatestJobs filters={filters} onChange={update} onReset={reset} />
      <Suggested />
      <Stats />
      <HowItWorks />
      <Reviews />
      <Cta />
    </>
  );
} 