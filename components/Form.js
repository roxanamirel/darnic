"use client";

import { useActionState } from "react";

// Server action form that shows the action's { error } and disables inputs while pending.
export default function Form({ action, children, className = "grid gap-3" }) {
  const [state, formAction, pending] = useActionState((_, formData) => action(formData), null);
  return (
    <form action={formAction}>
      <fieldset disabled={pending} className={className}>
        {children}
        {state?.error && <p className="text-sm font-medium text-brand">{state.error}</p>}
      </fieldset>
    </form>
  );
}
