"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CreateBlogPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkLogin() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me/`, {
          credentials: "include",
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to check your login status.");
        }

        setAuthenticated(true);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Cannot connect to Django."
        );
      } finally {
        setChecking(false);
      }
    }

    checkLogin();
  }, [router]);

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

      const response = await fetch(`${API_URL}/api/blogs/`, {
        method: "POST",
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
          : `Could not create the blog (${response.status}).`;

        throw new Error(message);
      }

      router.push("/");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to create the blog."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="create-page">
      <section className="card">
        <Link href="/">← Back to blogs</Link>

        <h1>Create a blog</h1>
        <p className="subtitle">Share your ideas with the community.</p>

        {checking ? (
          <p>Checking your login...</p>
        ) : authenticated ? (
          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              required
              maxLength={200}
              placeholder="Enter your blog title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />

            <p className="counter">{title.length}/200 characters</p>

            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              required
              rows={12}
              placeholder="Write your blog here..."
              value={content}
              onChange={(event) => setContent(event.target.value)}
            />

            <button type="submit" disabled={saving}>
              {saving ? "Publishing..." : "Publish blog"}
            </button>
          </form>
        ) : (
          <p>
            Please <Link href="/login">log in</Link> to create a blog.
          </p>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </section>

      <style jsx>{`
        .create-page {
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
          box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06);
        }

        h1 {
          margin: 24px 0 8px;
          font-size: 30px;
        }

        .subtitle {
          margin-bottom: 28px;
          color: #64748b;
          line-height: 1.6;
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

        .counter {
          margin-top: 6px;
          color: #64748b;
          font-size: 12px;
          text-align: right;
        }

        button {
          margin-top: 24px;
          padding: 13px 24px;
          border: 0;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font: inherit;
          font-weight: 600;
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