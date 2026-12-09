"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Field } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useAuthStore, type SignUpInput } from "@/lib/auth-store";
import { ApiError } from "@/lib/api";
import { signUpSchema, flattenZodErrors } from "@/lib/validators";

const empty: SignUpInput = {
  fullName: "",
  email: "",
  password: "",
  companyName: "",
  companyCity: "Riyadh",
  vatNumber: "",
};

export default function SignUpPage() {
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);

  const [form, setForm] = useState<SignUpInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof SignUpInput>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
    setFormError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = signUpSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }

    setLoading(true);
    try {
      // Backend expects optional vatNumber as string (default ""); city defaults to Riyadh.
      await signUp({
        ...parsed.data,
        companyCity: parsed.data.companyCity || "Riyadh",
        vatNumber: parsed.data.vatNumber ?? "",
      });
      router.replace("/workspace");
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.status === 409)
          setErrors({ email: "An account with this email already exists" });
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
      eyebrow="Create account"
      title={
        <>
          Start running the <span className="text-teal-900">workforce.</span>
        </>
      }
      subtitle="Create your company workspace in one step. You'll get the Owner / Admin role with full access, and we set up your chart-ready company settings automatically."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-teal-900 hover:text-teal-800"
          >
            Sign in
          </Link>
        </>
      }
    >
      <div className="mb-6">
        <h2 className="text-[16px] font-medium tracking-tight text-stone-900">
          Create your company
        </h2>
        <p className="mt-1 text-[12px] text-stone-500">
          You become the Owner / Admin for this workspace.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field
          label="Full name"
          name="fullName"
          autoComplete="name"
          placeholder="Ahmed Al-Farsi"
          value={form.fullName}
          onChange={(e) => set("fullName", e.target.value)}
          error={errors.fullName}
        />
        <Field
          label="Work email"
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
          autoComplete="new-password"
          placeholder="At least 12 characters"
          hint="min 12 · upper · lower · number · symbol"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          error={errors.password}
        />

        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Company name"
            name="companyName"
            autoComplete="organization"
            placeholder="Al-Farsi Contracting"
            value={form.companyName}
            onChange={(e) => set("companyName", e.target.value)}
            error={errors.companyName}
          />
          <Field
            label="Head office city"
            name="companyCity"
            placeholder="Riyadh"
            value={form.companyCity}
            onChange={(e) => set("companyCity", e.target.value)}
            error={errors.companyCity}
          />
        </div>

        <Field
          label="VAT number"
          name="vatNumber"
          placeholder="300000000000003"
          hint="optional"
          value={form.vatNumber ?? ""}
          onChange={(e) => set("vatNumber", e.target.value)}
          error={errors.vatNumber}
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
          Create account <ArrowRight className="h-3.5 w-3.5" />
        </SubmitButton>
      </form>

      <p className="mt-4 font-mono text-[10px] leading-relaxed text-stone-400">
        By continuing you agree to the Terms and the PDPL-aligned privacy
        notice. You can add teammates and roles from Access Control after
        signing in.
      </p>
    </AuthShell>
  );
}
