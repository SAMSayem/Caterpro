"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { apiFetch, authClient } from "@/lib/auth";

export default function Register() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Use at least 8 characters, including uppercase, lowercase and a number.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signUp.email({ name: name.trim(), email: email.trim().toLowerCase(), password });
      if (result.error) throw new Error(result.error.message || "Registration failed.");
      if (phone.trim()) {
        const profileResponse = await apiFetch("/profile", { method: "PATCH", body: JSON.stringify({ phone: phone.trim() }) });
        if (!profileResponse.ok) setError("Your account was created. You can add your contact number later from Profile settings.");
      }
      router.push("/dashboard/customer");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create account."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-image register-image" />
        <div className="auth-quote">
          <span className="eyebrow">MAKE ROOM FOR SOMETHING SPECIAL</span>
          <h2>Your moments.<br />Our <em>hospitality.</em></h2>
          <p>Start planning a gathering worth remembering.</p>
        </div>
        <span className="auth-image-credit">THE CATERPRO EXPERIENCE / 2026</span>
      </div>

      <div className="auth-side">
        <div className="auth-form-wrap">
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> Back to home
          </Link>

          <span className="eyebrow">JOIN THE CATERPRO TABLE</span>
          <h1>Let's get<br /><em>started.</em></h1>
          <p className="auth-sub">
            Create an account to plan your next occasion.
          </p>

          <form className="auth-form" onSubmit={handleRegister}>
            <label>
              Full name
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Contact number
              <input type="tel" placeholder="+8801XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </label>

            {error && <p role="alert" style={{ color: "#c0392b" }}>{error}</p>}

            <button className="button button-dark" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowUpRight size={16} />}
            </button>
            <div className="or"><span />or continue with<span /></div>
            <button className="google-button" type="button" disabled={loading} onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard/customer" })}>
              <b>G</b> Sign up with Google
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link href="/login">Sign in <ArrowUpRight size={14} /></Link>
          </p>

          <p className="auth-legal">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </main>
  );
}
