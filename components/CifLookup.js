"use client";

import { useState, useTransition } from "react";
import { lookupOrganization } from "@/app/ong/actions";

// Fills the surrounding form with ANAF's public data for the typed CIF.
export default function CifLookup({ t, defaultValue }) {
  const [error, setError] = useState();
  const [pending, startTransition] = useTransition();

  function lookup(event) {
    const form = event.currentTarget.form;
    startTransition(async () => {
      const result = await lookupOrganization(form.elements.cif.value);
      setError(result.error);
      for (const [name, value] of Object.entries(result.org ?? {})) {
        if (value) form.elements[name].value = value;
      }
    });
  }

  return (
    <div className="grid gap-1.5 sm:col-span-2">
      <label htmlFor="cif" className="text-sm font-medium">
        {t.org.cif}
      </label>
      <div className="flex gap-2">
        <input id="cif" name="cif" required defaultValue={defaultValue} className="input" />
        <button type="button" onClick={lookup} aria-busy={pending} disabled={pending} className="btn-ghost shrink-0">
          {t.org.lookup}
        </button>
      </div>
      <span className={error ? "text-sm font-medium text-brand" : "hint"}>{error ?? t.org.lookupHint}</span>
    </div>
  );
}
