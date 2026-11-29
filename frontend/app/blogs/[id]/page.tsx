"use client";

// import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Blog = {
  id: number;
  title: string;
  content: string;
  author: number;
  author_name: string;
  created_at: string;
  updated_at: string;
};

function BlogDetailPage()  {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [blog, setBlog] = useState<Blog | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPage() {
      setLoading(true);
      setError("");
      setBlog(null);
      setUserId(null);

      try {
        const response = await fetch(`${API_URL}/api/blogs/${id}/`, {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Blog not found."
              : "Unable to load this blog."
          );
        }

        const data = await response.json();

        if (active) setBlog(data);

        // Visitors can read blogs without logging in.
        const userResponse = await fetch(`${API_URL}/api/auth/me/`, {
          credentials: "include",
          cache: "no-store",
        });

        if (userResponse.ok) {
          const user = await userResponse.json();
          if (active) setUserId(user.id);
        } else if (userResponse.status !== 401) {
          throw new Error("Unable to check your login status.");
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

    loadPage();

    return () => {
      active = false;
    };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Delete this blog permanently?")) return;

    setDeleting(true);
    setError("");

    try {
      const csrfResponse = await fetch(`${API_URL}/api/auth/csrf/`, {
        credentials: "include",
      });

      if (!csrfResponse.ok) {
        throw new Error("Could not get the CSRF token.");
      }

      const csrf = await csrfResponse.json();

      const response = await fetch(`${API_URL}/api/blogs/${id}/`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "X-CSRFToken": csrf.csrfToken,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.detail || "Unable to delete this blog.");
      }

      // A successful DELETE can have an empty response body.
      router.push("/");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setDeleting(false);
    }
    
  }

  return (
    <main className="detail-page">
      <article className="card">
        <Link href="/">← Back to blogs</Link>

        {loading ? (
          <p className="notice">Loading blog...</p>
        ) : (
          <>
            {blog && (
              <>
                <h1>{blog.title}</h1>

                <p className="meta">
                  By {blog.author_name} ·{" "}
                  {new Date(blog.created_at).toLocaleDateString()}
                </p>

                <div className="content">{blog.content}</div>

                <p className="meta">
                  Last updated:{" "}
                  {new Date(blog.updated_at).toLocaleString()}
                </p>

{userId === blog.author && (
  <div className="actions">
    <Link
      href={`/blogs/${blog.id}/edit`}
      style={{ marginRight: 20, color: "#2563eb" }}
    >
      Edit blog
    </Link>

    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
    >
      {deleting ? "Deleting..." : "Delete blog"}
    </button>
  </div>
)}
              </>
            )}
          </>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </article>

      <style jsx>{`
        .detail-page {
          min-height: 100vh;
          padding: 40px 16px;
          background: #f1f5f9;
          color: #0f172a;
          font-family: Arial, sans-serif;
        }

        .card {
          box-sizing: border-box;
          max-width: 850px;
          margin: 0 auto;
          padding: 36px;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          background: white;
        }

        h1 {
          margin: 28px 0 16px;
          font-size: clamp(28px, 5vw, 42px);
          line-height: 1.2;
          overflow-wrap: anywhere;
        }

        .meta {
          color: #64748b;
          font-size: 14px;
          line-height: 1.6;
        }

        .content {
          margin: 32px 0;
          color: #334155;
          font-size: 17px;
          line-height: 1.9;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .actions {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
        }

        button {
          padding: 12px 20px;
          border: 0;
          border-radius: 8px;
          background: #dc2626;
          color: white;
          font: inherit;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .notice {
          margin-top: 24px;
        }

        .error {
          margin-top: 20px;
          padding: 14px;
          border-radius: 8px;
          background: #fee2e2;
          color: #991b1b;
        }

        @media (max-width: 480px) {
          .card {
            padding: 22px;
          }
        }
      `}</style>
    </main>
  );

}
export default function Page() {
  return (
    <Suspense fallback={<p>Loading blog...</p>}>
      <BlogDetailPage />
    </Suspense>
  );
}
