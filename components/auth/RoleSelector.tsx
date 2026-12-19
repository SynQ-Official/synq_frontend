"use client";

import { SERIF } from "@/components/home/typography";
import { authRoleCopy } from "@/lib/i18n/authRole";
import type { AuthRole } from "@/lib/config/auth-role";
import type { SiteLang } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * "How would you like to sign in?": two native radios (arrow keys, focus and screen readers for free). Nothing is
 * pre-selected unless the URL says so: the visitor states which account they use, SynQ never guesses.
 */
export function RoleSelector({ role, onChange, language }: { role: AuthRole | null; onChange: (role: AuthRole) => void; language: SiteLang }) {
  const copy = authRoleCopy[language];
  const options = [
    { value: "patient", ...copy.patient },
    { value: "parent", ...copy.parent },
  ] as const;
  return (
    <fieldset className="mt-8">
      <legend className="text-[1rem] text-ink-soft">{copy.legend}</legend>
      <div className="mt-3 grid grid-cols-2 gap-x-6">
        {options.map(({ value, title, hint }) => (
          <label key={value} className="relative cursor-pointer rounded-md border-t border-line-strong pb-2 pt-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-teal-500">
            <input type="radio" name="auth-role" value={value} checked={role === value} onChange={() => onChange(value)} className="peer sr-only" />
            <span aria-hidden className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-500 ease-out-soft peer-checked:scale-x-100 rtl:origin-right" />
            <span className={cn(SERIF, "block text-[1.5rem] font-light leading-tight text-teal-600 transition-colors duration-300 peer-checked:text-ink rtl:font-normal")}>{title}</span>
            <span className="mt-1.5 block text-[0.9375rem] leading-6 text-ink-soft">{hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
