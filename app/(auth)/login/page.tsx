"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useAuthStore } from "@/lib/auth-store";
import { ApiError } from "@/lib/api";
import { signInSchema, flattenZodErrors } from "@/lib/validators";

export default function LoginPage() {
  const router = useRouter();
  const signIn = useAuthStore((s) => s.signIn);

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
    setFormError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = signInSchema.safeParse(form);

    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }

    setLoading(true);

    try {
      await signIn(parsed.data.email, parsed.data.password);
      router.replace("/workspace");
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);

        if (err.errors.length) {
          setErrors(
            Object.fromEntries(
              err.errors.map((x) => [x.field || "_", x.message]),
            ),
          );
        }
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Sign in"
      title={
        <>
          Welcome back to <span className="text-teal-900">Nizam.</span>
        </>
      }
      subtitle="Continue where your site left off — workers, timesheets, payroll, invoices, all in one record."
      footer={
        <>
          New to Nizam?{" "}
          <Link
            href="/signup"
            className="font-medium text-teal-900 hover:text-teal-800"
          >
            Create a company account
          </Link>
        </>
      }
    >
      <div className="mb-6">
        <h2 className="text-[16px] font-medium tracking-tight text-stone-900">
          Sign in
        </h2>
        <p className="mt-1 text-[12px] text-stone-500">
          Use the email your company registered with.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.sa"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          error={errors.email}
        />

        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••••••"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          error={errors.password}
        />

        {formError && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700"
          >
            {formError}
          </div>
        )}

        <SubmitButton loading={loading}>
          Continue to workspace <ArrowRight className="h-3.5 w-3.5" />
        </SubmitButton>
      </form>

      <div className="mt-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-stone-200" />
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-stone-400">
          Secure session
        </span>
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      <p className="mt-3 font-mono text-[10px] leading-relaxed text-stone-400">
        Access tokens are short-lived. Refresh rotates on every use. Signing out
        revokes the session on all devices.
      </p>
    </AuthShell>
  );
}
