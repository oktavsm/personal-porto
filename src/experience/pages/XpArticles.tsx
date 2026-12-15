import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { publicApi, type PublicArticle } from "../../lib/publicApi";
import { attachFollowPreview } from "../motion/followPreview";
import previewStyles from "../ui/FollowPreview.module.css";
import { KineticHeading } from "../ui/KineticHeading";
import { SpotlightCard } from "../ui/SpotlightCard";
import styles from "./pages.module.css";

const FALLBACK_CATEGORIES = [
  "All",
  "Reflection",
  "Workshop",
  "Project Log",
  "Learning Note",
  "TELADAN Journey",
  "Event Story",
  "Technical Note",
  "Personal Essay",
];

function formatDate(iso?: string | null) {
  if (!iso) return "Draft";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function XpArticles() {
  const [articles, setArticles] = useState<PublicArticle[]>([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.allSettled([publicApi.articles(), publicApi.categories("article")])
      .then(([articleRes, catRes]) => {
        if (articleRes.status !== "fulfilled") throw new Error("Failed");
        const { data } = articleRes.value;
        setArticles(data);
        if (catRes.status === "fulfilled" && catRes.value.data.length > 0) {
          setCategories(["All", ...catRes.value.data.map((c) => c.label).filter((l) => l !== "All")]);
        } else {
          const derived = Array.from(new Set(data.map((a) => a.category)));
          setCategories(["All", ...derived.filter((l) => l !== "All")]);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load articles. Please try again.");
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    let result = articles;
    if (activeCategory !== "All") {
      result = result.filter((a) => a.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q)) ||
          a.category.toLowerCase().includes(q),
      );
    }
    return result;
  }, [articles, activeCategory, searchQuery]);

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview || loading) return undefined;
    return attachFollowPreview(list, preview);
  }, [filtered.length, loading]);

  return (
    <div className={`reading-surface ${styles.readingSurface}`}>
      <section className={styles.page}>
        <p className={styles.eyebrow}>
          <span className={styles.rule} />
          <span>Writing</span>
        </p>
        <KineticHeading as="h1" text="Notes & Reflections" className={styles.title} />
        <p className={styles.lede}>
          A living archive of things I learn, build, experience, and reflect on, from workshops and projects to personal growth and technical notes.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "24px", alignItems: "center" }}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search articles"
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterRow} role="group" aria-label="Filter by category">
          {categories.map((cat) => {
            const isActive = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                className={[styles.filterBtn, isActive ? styles.filterBtnActive : ""].filter(Boolean).join(" ")}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
                {isActive ? <span className={styles.filterLine} aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>

        {loading ? (
          <SpotlightCard style={{ marginTop: "24px" }}>Loading articles...</SpotlightCard>
        ) : error ? (
          <SpotlightCard style={{ marginTop: "24px" }}>{error}</SpotlightCard>
        ) : filtered.length === 0 ? (
          <p className={styles.body} style={{ marginTop: "24px" }}>
            {searchQuery
              ? `No articles matched "${searchQuery}". Try a different keyword.`
              : "No articles published yet. Check back soon."}
          </p>
        ) : (
          <ul ref={listRef} className={styles.list}>
            {filtered.map((article, idx) => (
              <li key={article.id} className={styles.row}>
                <Link
                  to={`/articles/${article.slug}`}
                  className={styles.rowLink}
                  data-preview={article.coverImage ?? undefined}
                  data-cursor="Read"
                >
                  <span className={styles.rowNum}>{String(idx + 1).padStart(2, "0")}</span>
                  <span className={styles.rowTitle}>{article.title}</span>
                  <span className={styles.rowSummary}>{article.excerpt}</span>
                  <span className={styles.rowMeta} data-scramble data-scramble-text={`${article.category} · ${formatDate(article.publishedAt)}`}>
                    {article.category} · {article.readingTime}m
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div ref={previewRef} className={previewStyles.preview} aria-hidden="true" />
      </section>
    </div>
  );
}
