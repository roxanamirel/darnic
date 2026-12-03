"use client";

import { useActionState } from "react";

// Server action form that shows the action's { error } and disables inputs while pending.
export default function Form({ action, children, className = "grid gap-3", closes }) {
  const [state, formAction, pending] = useActionState(async (_, formData) => {
    const result = await action(formData);
    if (closes && !result?.error) document.getElementById(closes).checked = false;
    return result;
  }, null);
  return (
    <form action={formAction}>
      <fieldset disabled={pending} className={className}>
        {children}
        {state?.error && <p className="text-sm font-medium text-brand">{state.error}</p>}
      </fieldset>
    </form>
  );
}
