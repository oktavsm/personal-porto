import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArticleContent, getArticleTableOfContents } from "../../components/articles/ArticleContent";
import { publicApi, type PublicArticle } from "../../lib/publicApi";
import { ActionButton } from "../ui/ActionButton";
import { LensImage } from "../ui/LensImage";
import { SpotlightCard } from "../ui/SpotlightCard";
import styles from "./pages.module.css";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function XpArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<PublicArticle | null>(null);
  const [related, setRelated] = useState<PublicArticle[]>([]);
  const [articleIndex, setArticleIndex] = useState<{ previous: PublicArticle | null; next: PublicArticle | null }>({
    previous: null,
    next: null,
  });
  const [linkCopied, setLinkCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    setArticle(null);
    setRelated([]);
    setLinkCopied(false);

    publicApi
      .article(slug)
      .then(({ data }) => {
        setArticle(data);
        document.title = data.seoTitle ? `${data.seoTitle} · Oktavianus Samuel` : `${data.title} · Oktavianus Samuel`;
        return Promise.all([
          publicApi.articles({ category: data.category, limit: "4" }),
          publicApi.articles(),
        ]).then(([sameCategory, allArticles]) => {
          setRelated(sameCategory.data.filter((a) => a.slug !== slug).slice(0, 3));
          const idx = allArticles.data.findIndex((item) => item.slug === slug);
          setArticleIndex({
            previous: idx > 0 ? allArticles.data[idx - 1] : null,
            next: idx >= 0 && idx < allArticles.data.length - 1 ? allArticles.data[idx + 1] : null,
          });
        });
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className={`reading-surface ${styles.readingSurface}`}>
        <section className={styles.page}>
          <SpotlightCard>Loading article...</SpotlightCard>
        </section>
      </div>
    );
  }

  if (notFound || !article) {
    return (
      <div className={`reading-surface ${styles.readingSurface}`}>
        <section className={styles.page}>
          <h1 className={styles.title}>Article not found.</h1>
          <div className={styles.actions}>
            <ActionButton variant="primary" to="/articles">
              Back to Articles
            </ActionButton>
          </div>
        </section>
      </div>
    );
  }

  const toc = getArticleTableOfContents(article.blocks ?? []);

  return (
    <div className={`reading-surface ${styles.readingSurface}`}>
      <div className={styles.progressBar} style={{ width: "100%", transform: `scaleX(${progress})` }} aria-hidden="true" />
      <article className={styles.page} style={{ maxWidth: "min(960px, 100%)" }}>
        <Link className={styles.backLink} to="/articles" data-cursor="Back">
          ← Notes &amp; Reflections
        </Link>

        <header style={{ maxWidth: "var(--read-width)", margin: "0 auto" }}>
          <p className={styles.eyebrow}>
            <span className={styles.rule} />
            <span>
              {article.category} · {article.publishedAt ? formatDate(article.publishedAt) : "Draft"} · {article.readingTime} min read
            </span>
          </p>
          <h1 className={styles.title} style={{ color: "var(--read-text)" }}>
            {article.title}
          </h1>
          {article.subtitle ? (
            <p className={styles.lede} style={{ color: "var(--read-text-muted)" }}>
              {article.subtitle}
            </p>
          ) : null}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginTop: "18px", paddingBottom: "20px", borderBottom: "1px solid var(--read-border)" }}>
            <span style={{ fontSize: "14px", color: "var(--read-text-muted)" }}>
              By <strong style={{ color: "var(--read-text)" }}>{article.author.name}</strong>
              {article.author.role ? ` · ${article.author.role}` : ""}
            </span>
            <ActionButton
              variant="secondary"
              onClick={() => {
                void navigator.clipboard?.writeText(window.location.href);
                setLinkCopied(true);
                window.setTimeout(() => setLinkCopied(false), 1600);
              }}
            >
              {linkCopied ? "Copied link" : "Copy link"}
            </ActionButton>
          </div>
        </header>

        {article.coverImage ? (
          <div style={{ maxWidth: "var(--read-width)", margin: "28px auto" }}>
            <LensImage src={article.coverImage} alt={article.coverAlt || article.title} ratio="16 / 9" loading="eager" />
          </div>
        ) : null}

        {toc.length > 1 ? (
          <nav aria-label="Article table of contents" style={{ maxWidth: "var(--read-width)", margin: "24px auto", padding: "16px", borderRadius: "10px", border: "1px solid var(--read-border)", background: "var(--read-card)" }}>
            <span className={styles.readingLabel} style={{ display: "block", marginBottom: "10px" }}>
              In this note
            </span>
            <div style={{ display: "grid", gap: "var(--space-1)" }}>
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={styles.tocLink}
                  style={item.level === 3 ? { paddingLeft: "var(--space-4)" } : undefined}
                >
                  {item.text}
                </a>
              ))}
            </div>
          </nav>
        ) : null}

        <div
          style={{
            maxWidth: "var(--read-width)",
            margin: "24px auto",
            fontSize: "calc(1.08rem * var(--read-font-scale, 1))",
            lineHeight: 1.75,
            textAlign: "var(--read-align, left)" as never,
            color: "var(--read-text)",
          }}
        >
          <ArticleContent blocks={article.blocks} />
        </div>

        {(articleIndex.previous || articleIndex.next) && (
          <nav aria-label="Article navigation" className={styles.grid2} style={{ maxWidth: "var(--read-width)", margin: "40px auto 0" }}>
            {articleIndex.previous ? (
              <Link to={`/articles/${articleIndex.previous.slug}`} style={{ padding: "16px", border: "1px solid var(--read-border)", borderRadius: "10px", textDecoration: "none", color: "var(--read-text)" }}>
                <span className={styles.readingLabel}>← Previous</span>
                <strong style={{ display: "block", marginTop: "6px" }}>{articleIndex.previous.title}</strong>
              </Link>
            ) : <span />}
            {articleIndex.next ? (
              <Link to={`/articles/${articleIndex.next.slug}`} style={{ padding: "16px", border: "1px solid var(--read-border)", borderRadius: "10px", textDecoration: "none", color: "var(--read-text)", textAlign: "right" }}>
                <span className={styles.readingLabel}>Next →</span>
                <strong style={{ display: "block", marginTop: "6px" }}>{articleIndex.next.title}</strong>
              </Link>
            ) : <span />}
          </nav>
        )}

        {related.length > 0 ? (
          <div style={{ maxWidth: "var(--read-width)", margin: "48px auto 0" }}>
            <span className={styles.readingLabel}>More from {article.category}</span>
            <div className={styles.grid2} style={{ marginTop: "14px" }}>
              {related.map((rel) => (
                <Link key={rel.id} to={`/articles/${rel.slug}`} style={{ padding: "16px", border: "1px solid var(--read-border)", borderRadius: "10px", textDecoration: "none", color: "var(--read-text)" }}>
                  <strong style={{ display: "block", marginBottom: "6px" }}>{rel.title}</strong>
                  <span style={{ fontSize: "13px", color: "var(--read-text-muted)" }}>{rel.excerpt}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </article>
    </div>
  );
}
