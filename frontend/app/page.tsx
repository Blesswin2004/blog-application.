"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type User = {
  id: number;
  username: string;
};

type Blog = {
  id: number;
  title: string;
  content: string;
  author_name: string;
  created_at: string;
};

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  // Check the current login session.
  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me/`, {
          credentials: "include",
          cache: "no-store",
        });

        if (response.ok) {
          setUser(await response.json());
        } else if (response.status !== 401) {
          setError("Unable to check your login status.");
        }
      } catch {
        setError("Cannot connect to Django. Check that it is running.");
      }
    }

    loadUser();
  }, []);

  // Fetch blogs whenever the page number changes.
  useEffect(() => {
    let active = true;

    async function loadBlogs() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/api/blogs/?page=${page}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load blogs.");
        }

        const data = await response.json();

        if (active) {
          setBlogs(data.results);
          setHasNext(Boolean(data.next));
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error ? error.message : "Something went wrong."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBlogs();

    return () => {
      active = false;
    };
  }, [page]);

  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    try {
      const csrfResponse = await fetch(`${API_URL}/api/auth/csrf/`, {
        credentials: "include",
      });

      if (!csrfResponse.ok) {
        throw new Error("Could not get the CSRF token.");
      }

      const csrf = await csrfResponse.json();

      const response = await fetch(`${API_URL}/api/auth/logout/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "X-CSRFToken": csrf.csrfToken,
        },
      });

      if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
      }

      setUser(null);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to log out."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <main className="home">
      <header className="header">
        <Link href="/" className="brand">BlogSpace</Link>

        <nav aria-label="Main navigation">
          {user ? (
            <>
              <span>Hello, {user.username}</span>
              <Link href="/blogs/new">Create Blog</Link>
              <button onClick={handleLogout} disabled={loggingOut}>
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <section className="intro">
        <p className="eyebrow">IDEAS · STORIES · EXPERIENCES</p>
        <h1>A space to share your thoughts.</h1>
        <p>Discover stories and perspectives from our community.</p>
      </section>

      {error && <p role="alert" className="error">{error}</p>}

      <section aria-label="Latest blogs" aria-busy={loading}>
        <h2>Latest blogs</h2>

        {loading ? (
          <p className="notice">Loading blogs...</p>
        ) : error ? null : blogs.length === 0 ? (
          <p className="notice">No blogs yet. Check back soon!</p>
        ) : (
          <div className="grid">
            {blogs.map((blog) => (
              <article className="card" key={blog.id}>
                <p className="meta">
                  By {blog.author_name} ·{" "}
                  {new Date(blog.created_at).toLocaleDateString()}
                </p>

                <h3>
  <Link href={`/blogs/${blog.id}`}>
    {blog.title}
  </Link>
</h3>

                <p className="preview">
                  {blog.content.length > 160
                    ? `${blog.content.slice(0, 160)}...`
                    : blog.content}
                </p>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && (
          <div className="pagination">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>

            <span>Page {page}</span>

            <button
              disabled={!hasNext}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>

      <style jsx>{`
        .home {
          min-height: 100vh;
          padding: 0 6% 48px;
          background: #f8fafc;
          color: #0f172a;
          font-family: Arial, sans-serif;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          padding: 24px 0;
          border-bottom: 1px solid #e2e8f0;
        }

        .brand {
          color: #2563eb;
          font-size: 26px;
          font-weight: 800;
          text-decoration: none;
        }

        nav {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 18px;
        }

        .intro {
          max-width: 720px;
          padding: 64px 0;
        }

        .eyebrow {
          color: #2563eb;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        h1 {
          margin: 16px 0;
          font-size: clamp(32px, 6vw, 56px);
          line-height: 1.1;
        }

        .intro > p:last-child {
          color: #64748b;
          line-height: 1.7;
        }

        h2 {
          margin-bottom: 24px;
          font-size: 26px;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 24px;
        }

        .card {
          min-width: 0;
          padding: 26px;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          overflow-wrap: anywhere;
        }

        .meta {
          color: #64748b;
          font-size: 13px;
          line-height: 1.6;
        }

        h3 {
          margin: 16px 0 12px;
          font-size: 22px;
        }

        .preview {
          color: #475569;
          line-height: 1.7;
          white-space: pre-wrap;
        }

        button {
          padding: 10px 16px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: white;
          color: #1e293b;
          font: inherit;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 16px;
          margin-top: 32px;
        }

        .notice {
          padding: 24px 0;
          color: #64748b;
        }

        .error {
          margin: 20px 0;
          padding: 16px;
          border-radius: 8px;
          background: #fee2e2;
          color: #991b1b;
        }
      `}</style>
    </main>
  );
}