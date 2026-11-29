"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!API_URL) {
        throw new Error("Backend URL is missing from .env.local.");
      }

      const csrfResponse = await fetch(`${API_URL}/api/auth/csrf/`, {
        credentials: "include",
      });

      if (!csrfResponse.ok) {
        throw new Error("Could not get the CSRF token.");
      }

      const csrfData = await csrfResponse.json();

      const response = await fetch(`${API_URL}/api/auth/login/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfData.csrfToken,
        },
        body: JSON.stringify(form),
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
          : `Login failed (${response.status}).`;

        throw new Error(message);
      }

      // Django stores the session in an HTTP-only cookie.
      router.push("/");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Link href="/">← Home</Link>

        <h1>Welcome back</h1>
        <p className="subtitle">Log in to write and manage your blogs.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            autoComplete="username"
            required
            value={form.username}
            onChange={(event) =>
              setForm({ ...form, username: event.target.value })
            }
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(event) =>
              setForm({ ...form, password: event.target.value })
            }
          />

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="register-link">
          Don&apos;t have an account? <Link href="/register">Register</Link>
        </p>
      </section>

      <style jsx>{`
        .login-page {
          min-height: 85vh;
          display: grid;
          place-items: center;
          padding: 32px 16px;
          background: #f1f5f9;
          color: #0f172a;
          font-family: Arial, sans-serif;
        }

        .login-card {
          box-sizing: border-box;
          width: 100%;
          max-width: 420px;
          padding: 32px;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
        }

        h1 {
          margin: 24px 0 8px;
          font-size: 28px;
        }

        .subtitle {
          margin-bottom: 24px;
          color: #64748b;
          line-height: 1.5;
        }

        label {
          display: block;
          margin: 16px 0 8px;
          font-weight: 600;
        }

        input {
          box-sizing: border-box;
          width: 100%;
          padding: 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: white;
          color: #0f172a;
          font-size: 16px;
        }

        input:focus-visible {
          outline: 2px solid #2563eb;
          outline-offset: 2px;
        }

        button {
          width: 100%;
          margin-top: 24px;
          padding: 13px;
          border: 0;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .error {
          margin-top: 16px;
          color: #b91c1c;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .register-link {
          margin-top: 24px;
          line-height: 1.5;
        }
      `}</style>
    </main>
  );
}