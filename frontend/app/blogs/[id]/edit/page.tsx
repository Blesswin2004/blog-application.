"use client";

// import { useEffect, useState, type FormEvent } from "react";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function EditBlogPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBlog() {
      setLoading(true);
      setAllowed(false);
      setError("");

      try {
        const userResponse = await fetch(`${API_URL}/api/auth/me/`, {
          credentials: "include",
          cache: "no-store",
        });

        if (userResponse.status === 401) {
          router.replace("/login");
          return;
        }

        if (!userResponse.ok) {
          throw new Error("Unable to check your login status.");
        }

        const user = await userResponse.json();

        const blogResponse = await fetch(`${API_URL}/api/blogs/${id}/`, {
          credentials: "include",
          cache: "no-store",
        });

        if (!blogResponse.ok) {
          throw new Error(
            blogResponse.status === 404
              ? "Blog not found."
              : "Unable to load this blog."
          );
        }

        const blog = await blogResponse.json();

        if (blog.author !== user.id) {
          throw new Error("You can edit only your own blogs.");
        }

        if (active) {
          setTitle(blog.title);
          setContent(blog.content);
          setAllowed(true);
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

    loadBlog();

    return () => {
      active = false;
    };
  }, [id, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!title.trim() || !content.trim()) {
      setError("Title and content cannot be empty.");
      return;
    }

    setSaving(true);

    try {
      const csrfResponse = await fetch(`${API_URL}/api/auth/csrf/`, {
        credentials: "include",
      });

      if (!csrfResponse.ok) {
        throw new Error("Could not get the CSRF token.");
      }

      const csrf = await csrfResponse.json();

      const response = await fetch(`${API_URL}/api/blogs/${id}/`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrf.csrfToken,
        },
        body: JSON.stringify({
          title: title.trim(),
          content,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = data
          ? Object.entries(data)
              .map(([field, value]) => {
                const text = Array.isArray(value)
                  ? value.join(" ")
                  : String(value);

                return field === "detail" ? text : `${field}: ${text}`;
              })
              .join("\n")
          : `Unable to update the blog (${response.status}).`;

        throw new Error(message);
      }

      router.push(`/blogs/${id}`);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to save changes."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="edit-page">
      <section className="card">
        <Link href={`/blogs/${id}`}>← Back to blog</Link>

        <h1>Edit your blog</h1>

        {loading ? (
          <p>Loading...</p>
        ) : allowed ? (
          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              required
              maxLength={200}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />

            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              required
              rows={12}
              value={content}
              onChange={(event) => setContent(event.target.value)}
            />

            <div className="actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </button>

              <Link href={`/blogs/${id}`}>Cancel</Link>
            </div>
          </form>
        ) : null}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </section>

      <style jsx>{`
        .edit-page {
          min-height: 100vh;
          padding: 40px 16px;
          background: #f1f5f9;
          color: #0f172a;
          font-family: Arial, sans-serif;
        }

        .card {
          box-sizing: border-box;
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding: 32px;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          background: white;
        }

        h1 {
          margin: 24px 0;
          font-size: 30px;
        }

        label {
          display: block;
          margin: 20px 0 8px;
          font-weight: 600;
        }

        input,
        textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 14px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: white;
          color: #0f172a;
          font: inherit;
          line-height: 1.6;
        }

        textarea {
          resize: vertical;
        }

        input:focus-visible,
        textarea:focus-visible {
          outline: 2px solid #2563eb;
          outline-offset: 2px;
        }

        .actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
          margin-top: 24px;
        }

        button {
          padding: 13px 24px;
          border: 0;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font: inherit;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .error {
          margin-top: 20px;
          padding: 14px;
          border-radius: 8px;
          background: #fee2e2;
          color: #991b1b;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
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
    <Suspense fallback={<p>Loading editor...</p>}>
      <EditBlogPage />
    </Suspense>
  );
}