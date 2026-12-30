"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button, Brand } from "../../store";
export default function Login() {
  const router = useRouter();
  const [visible, toggle] = useState(false);
  const [error, setError] = useState("");
  function login(e) {
    e.preventDefault();
    const { user, pass } = e.currentTarget.elements;
    if (!user.value.trim() || !pass.value.trim())
      return setError("Enter both demo fields.");
    try {
      sessionStorage.setItem("studio-demo", "open");
    } catch {
      return setError("Allow browser session storage to enter the demo.");
    }
    const next = new URLSearchParams(location.search).get("next");
    router.replace(
      /^\/admin(?:\/[a-zA-Z0-9_-]+)*$/.test(next) ? next : "/admin",
    );
  }
  return (
    <div className="gate">
      <form className="panel login" onSubmit={login} autoComplete="off">
        <Brand />
        <h1>Admin Login</h1>
        <p>
          Local demonstration only. Use any two non-empty demo values.
          Credentials are neither verified nor saved.
        </p>
        <label>
          Email or username
          <input name="user" autoComplete="off" required />
        </label>
        <label>
          Password
          <div className="secret">
            <input
              name="pass"
              type={visible ? "text" : "password"}
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => toggle(!visible)}
              aria-label={visible ? "Hide password" : "Show password"}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>
        {error && <span role="alert">{error}</span>}
        <Button>Login</Button>
      </form>
    </div>
  );
}
