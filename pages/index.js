import Head from "next/head";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export default function HomePage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const stats = useMemo(() => {
    return {
      total: notices.length,
      urgent: notices.filter((notice) => notice.priority === "Urgent").length,
      exams: notices.filter((notice) => notice.category === "Exam").length
    };
  }, [notices]);

  async function loadNotices() {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/notices");
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Could not load notices.");
        setNotices([]);
        return;
      }

      setNotices(result.notices || []);
    } catch {
      setMessage("Could not reach the notices API. Please try again.");
      setNotices([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotices();
  }, []);

  async function deleteNotice(notice) {
    const confirmed = window.confirm(
      `Delete "${notice.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    const response = await fetch(`/api/notices/${notice.id}`, {
      method: "DELETE"
    });

    if (response.ok) {
      setNotices((current) => current.filter((item) => item.id !== notice.id));
      setMessage("Notice deleted successfully.");
      return;
    }

    setMessage("Could not delete the notice. Please try again.");
  }

  return (
    <>
      <Head>
        <title>Reno Notice Board</title>
        <meta
          name="description"
          content="A full CRUD Notice Board built with Next.js Pages Router and Prisma."
        />
      </Head>

      <main className="app-shell">
        <section className="hero">
          <nav className="topbar" aria-label="Primary">
            <div className="brand-mark">Reno</div>
            <Link href="/notices/new" className="primary-button">
              Add notice
            </Link>
          </nav>

          <div className="hero-content">
            <p className="eyebrow">Engineering Assignment</p>
            <h1>Institution Notice Board</h1>
            <p>
              Create, update, publish and manage campus announcements with
              urgent-first ordering from the database query.
            </p>
          </div>

          <div className="stats-strip" aria-label="Notice summary">
            <div>
              <strong>{stats.total}</strong>
              <span>Total notices</span>
            </div>
            <div>
              <strong>{stats.urgent}</strong>
              <span>Urgent first</span>
            </div>
            <div>
              <strong>{stats.exams}</strong>
              <span>Exam updates</span>
            </div>
          </div>
        </section>

        <section className="notice-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Live board</p>
              <h2>All notices</h2>
            </div>
            <button className="ghost-button" type="button" onClick={loadNotices}>
              Refresh
            </button>
          </div>

          {message && <p className="toast">{message}</p>}

          {loading ? (
            <div className="empty-state">Loading notices...</div>
          ) : notices.length === 0 ? (
            <div className="empty-state">
              <h3>No notices yet</h3>
              <p>Create the first notice to start the board.</p>
              <Link href="/notices/new" className="primary-button">
                Add notice
              </Link>
            </div>
          ) : (
            <div className="notice-grid">
              {notices.map((notice) => (
                <article
                  className={`notice-card ${
                    notice.priority === "Urgent" ? "is-urgent" : ""
                  }`}
                  key={notice.id}
                >
                  {notice.imageUrl && (
                    <img src={notice.imageUrl} alt="" className="notice-image" />
                  )}
                  <div className="card-topline">
                    <span className={`category-pill ${notice.category.toLowerCase()}`}>
                      {notice.category}
                    </span>
                    {notice.priority === "Urgent" && (
                      <span className="urgent-badge">Urgent</span>
                    )}
                  </div>
                  <h3>{notice.title}</h3>
                  <p>{notice.body}</p>
                  <div className="card-footer">
                    <time dateTime={notice.publishDate}>
                      {formatDate(notice.publishDate)}
                    </time>
                    <div className="card-actions">
                      <Link href={`/notices/${notice.id}/edit`} className="edit-link">
                        Edit
                      </Link>
                      <button type="button" onClick={() => deleteNotice(notice)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
