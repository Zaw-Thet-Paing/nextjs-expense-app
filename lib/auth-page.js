import Link from "next/link";
import { login, register } from "../app/actions";

export default function AuthPage({ creating, error }) {
  const message = creating
    ? error === "exists"
      ? "An account already uses that email."
      : "Enter a valid email and a password of at least 12 characters."
    : "Check your email and password and try again.";
  return (
    <main className="auth">
      <div className="brand">
        <span>◈</span> Ledger
      </div>
      <section className="panel">
        <h1>{creating ? "Create your account" : "Login to your account"}</h1>
        <p>Track everyday spending in Myanmar kyat.</p>
        {error && (
          <p role="alert" className="error">
            {message}
          </p>
        )}
        <form action={creating ? register : login}>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={creating ? "new-password" : "current-password"}
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          {creating && <small>Use at least 12 characters.</small>}
          <button>{creating ? "Create account" : "Sign in"}</button>
        </form>
        <p>
          {creating ? "Already registered? " : "New to Ledger? "}
          <Link href={creating ? "/login" : "/register"}>
            {creating ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
