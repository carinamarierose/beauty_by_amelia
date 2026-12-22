"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <section>
      <div style={{ width: "min(420px, 100% - 2.5rem)", margin: "0 auto" }}>
        <div className="card" style={{ padding: "2.2rem 1.8rem", textAlign: "center" }}>
          <span className="eyebrow">Kun for Amelia</span>
          <h1 style={{ fontSize: "2.2rem" }}>Logg inn</h1>
          <form action={action} style={{ textAlign: "left" }}>
            {state?.error && <div className="error">{state.error}</div>}
            <div className="field"><label htmlFor="pw">Passord</label><input id="pw" name="password" type="password" autoFocus required autoComplete="current-password" /></div>
            <button className="btn" style={{ width: "100%" }} disabled={pending}>{pending ? "Logger inn …" : "Logg inn"}</button>
          </form>
        </div>
      </div>
    </section>
  );
}
