"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login, requestPasswordReset, updatePassword } from "@/app/admin/actions/auth";
import type { ActionResult } from "@/app/admin/actions/common";
import { Spinner } from "./ui";
import { cn } from "@/lib/utils";

function PasswordInput({ id, name, error, autoComplete, label }: { id: string; name: string; error?: string; autoComplete: string; label: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input id={id} name={name} type={show ? "text" : "password"} autoComplete={autoComplete} required aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-e` : undefined} className={cn("field pr-12", error && "field-error")} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-mocha hover:bg-beige/60">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p id={`${id}-e`} className="mt-1 text-xs text-red-800">{error}</p>}
    </div>
  );
}

function Alert({ state }: { state: ActionResult }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={cn("rounded-xl px-4 py-3 text-sm", state.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900")}>
      {state.message}
    </p>
  );
}

export function LoginForm({ linkError }: { linkError?: boolean }) {
  const [state, action, pending] = useActionState(login, { ok: false, message: linkError ? "That link is invalid or has expired. Request a new one." : "" });
  return (
    <form action={action} noValidate className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl text-espresso">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Sign in to manage your website.</p>
      </div>
      <Alert state={state} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} aria-invalid={!!state.errors?.email || undefined} className={cn("field", state.errors?.email && "field-error")} />
        {state.errors?.email && <p className="mt-1 text-xs text-red-800">{state.errors.email}</p>}
      </div>
      <PasswordInput id="password" name="password" label="Password" autoComplete="current-password" error={state.errors?.password} />
      <button type="submit" disabled={pending} className="btn-primary w-full">{pending && <Spinner />} {pending ? "Signing in…" : "Sign in"}</button>
      <p className="text-center text-sm"><Link href="/admin/forgot-password" className="text-mocha underline decoration-caramel underline-offset-4">Forgot password?</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, { ok: false, message: "" });
  return (
    <form action={action} noValidate className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl text-espresso">Reset password</h1>
        <p className="mt-1 text-sm text-muted">Enter your admin email and we’ll send a reset link.</p>
      </div>
      <Alert state={state} />
      {!state.ok && (
        <>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required className={cn("field", state.errors?.email && "field-error")} />
          </div>
          <button type="submit" disabled={pending} className="btn-primary w-full">{pending && <Spinner />} Send reset link</button>
        </>
      )}
      <p className="text-center text-sm"><Link href="/admin/login" className="text-mocha underline decoration-caramel underline-offset-4">Back to sign in</Link></p>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(updatePassword, { ok: false, message: "" });
  return (
    <form action={action} noValidate className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl text-espresso">Choose a new password</h1>
        <p className="mt-1 text-sm text-muted">At least 10 characters.</p>
      </div>
      <Alert state={state} />
      <PasswordInput id="password" name="password" label="New password" autoComplete="new-password" error={state.errors?.password} />
      <PasswordInput id="confirm" name="confirm" label="Confirm password" autoComplete="new-password" error={state.errors?.confirm} />
      <button type="submit" disabled={pending} className="btn-primary w-full">{pending && <Spinner />} Update password</button>
    </form>
  );
}
