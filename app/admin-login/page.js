"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        window.location.href = "/admin";
      } else {
        setError("Incorrect admin password. Please try again.");
        setLoading(false);
      }
    } catch {
      setError("Failed to sign in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] bg-light-surface-container-low flex flex-col">
      {/* Minimal Auth Sub-Header */}
      <div className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>Back to Storefront</span>
          </Link>
          <span className="font-label text-label-sm px-3 py-1 rounded-full bg-light-surface-variant text-light-primary">
            Admin Console
          </span>
        </div>
      </div>

      {/* Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center p-gutter-md lg:p-gutter-xl">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[26px]"
                aria-hidden="true"
              >
                admin_panel_settings
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Brain Teasers Admin
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Sign in to manage orders, shipping statuses, and customer
                details.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Admin Password
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  className={`w-full pl-10 pr-11 py-2.5 rounded-DEFAULT border bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant/60 font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none ${
                    error
                      ? "border-light-error"
                      : "border-light-outline-variant"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </label>

            {error && (
              <div className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-label text-label-sm flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-[16px]"
                  aria-hidden="true"
                >
                  error
                </span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-DEFAULT bg-light-primary text-light-on-primary hover:opacity-90 disabled:opacity-50 transition-colors duration-state-change cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                login
              </span>
              <span className="font-label text-label-lg">
                {loading ? "Signing in..." : "Sign In to Dashboard"}
              </span>
            </button>
          </form>

          <div className="pt-4 border-t border-light-outline-variant flex items-center justify-center gap-2 text-light-on-surface-variant">
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="font-label text-label-sm">
              Authorized staff access only
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
