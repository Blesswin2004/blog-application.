"use client";import { useRouter } from "next/navigation";

import { useState, type FormEvent } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);

    if (form.password !== form.confirm_password) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (!API_URL) {
        throw new Error("Backend URL is missing from .env.local.");
      }

      // Get a CSRF token and its cookie from Django.
      const csrfResponse = await fetch(`${API_URL}/api/auth/csrf/`, {
        credentials: "include",
      });

      if (!csrfResponse.ok) {
        throw new Error("Could not get the CSRF token.");
      }

      const csrfData = await csrfResponse.json();

      // Send registration details to Django.
      const response = await fetch(`${API_URL}/api/auth/register/`, {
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
        const errors = data
          ? Object.entries(data)
              .map(([field, value]) => {
                const text = Array.isArray(value)
                  ? value.join(" ")
                  : String(value);
                return `${field}: ${text}`;
              })
              .join("\n")
          : `Registration failed (${response.status}).`;

        throw new Error(errors);
      }

      // setSuccess(true);
      // setMessage("Registration successful! You can log in once the login page is ready.");
      // setForm({
      //   username: "",
      //   email: "",
      //   password: "",
      //   confirm_password: "",
      // });

      router.push("/login");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page">
      <section className="register-card">
        <Link href="/" className="back-link">← Home</Link>

        <h1>Create an account</h1>
        <p className="subtitle">Join our blog and share your ideas.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            autoComplete="username"
            required
            maxLength={150}
            value={form.username}
            onChange={(e) =>
              setForm({ ...form, username: e.target.value })
            }
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <label htmlFor="confirm-password">Confirm password</label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={form.confirm_password}
            onChange={(e) =>
              setForm({ ...form, confirm_password: e.target.value })
            }
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        {message && (
          <p
            role={success ? "status" : "alert"}
            className={success ? "message success" : "message error"}
          >
            {message}
          </p>
        )}
      </section>

      <style jsx>{`
        .register-page {
          min-height: 85vh;
          display: grid;
          place-items: center;
          padding: 32px 16px;
          background: #f1f5f9;
          color: #0f172a;
          font-family: Arial, sans-serif;
        }

        .register-card {
          width: 100%;
          max-width: 420px;
          padding: 32px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
        }

        .back-link {
          color: #2563eb;
          text-decoration: none;
        }

        h1 {
          margin: 24px 0 8px;
          font-size: 28px;
        }

        .subtitle {
          margin-bottom: 24px;
          color: #64748b;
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

        .message {
          margin-top: 20px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          line-height: 1.5;
        }

        .success { color: #15803d; }
        .error { color: #b91c1c; }
      `}</style>
    </main>
  );
}