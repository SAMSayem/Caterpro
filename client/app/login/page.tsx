"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (result.error) throw new Error(result.error.message || "Invalid email or password.");
      router.push("/dashboard/customer");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-image" />
        <div className="auth-quote">
          <span className="eyebrow">WELCOME TO THE TABLE</span>
          <h2>
            Good things
            <br />
            happen when
            <br />
            <em>we gather.</em>
          </h2>
          <p>Exceptional food. Meaningful moments. A little more magic.</p>
        </div>
        <span className="auth-image-credit">
          THE CATERPRO EXPERIENCE / 2026
        </span>
      </div>

      <div className="auth-side">
        <div className="auth-form-wrap">
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> Back to home
          </Link>

          <span className="eyebrow">YOUR NEXT GATHERING AWAITS</span>

          <h1>
            Welcome
            <br />
            <em>back.</em>
          </h1>

          <p className="auth-sub">
            Sign in to continue planning something special.
          </p>

          <form className="auth-form" onSubmit={handleLogin}>
            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  style={{ paddingRight: "45px", width: "100%" }}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <div className="auth-options">
              <label className="remember">
                <input type="checkbox" /> Remember me
              </label>
              <Link href="#">Forgot password?</Link>
            </div>

            {error && (
              <p
                role="alert"
                style={{
                  color: "#c0392b",
                  fontSize: "14px",
                  margin: "0",
                }}
              >
                {error}
              </p>
            )}

            <button
              className="button button-dark"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowUpRight size={16} />}
            </button>

            <div className="or">
              <span />
              or continue with
              <span />
            </div>

            <button className="google-button" type="button" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard/customer" })}>
              <b>G</b> Continue with Google
            </button>
          </form>

          <p className="auth-switch">
            New to CaterPro?{" "}
            <Link href="/register">
              Create an account <ArrowUpRight size={14} />
            </Link>
          </p>

          <p className="auth-legal">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </main>
  );
}
