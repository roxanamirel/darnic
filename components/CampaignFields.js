import { SWATCHES, THEMES } from "@/lib/themes";

export default function CampaignFields({ t, campaign }) {
  return (
    <>
      <label className="label">
        {t.dashboard.title}
        <input name="title" required defaultValue={campaign.title} className="input" />
      </label>
      <label className="label">
        {t.dashboard.description}
        <textarea name="description" rows={3} defaultValue={campaign.description ?? ""} className="input" />
      </label>
      <label className="label">
        {t.dashboard.shippingAddress}
        <span className="hint">{t.dashboard.shippingHint}</span>
        <input name="shipping_address" required defaultValue={campaign.shipping_address} className="input" />
      </label>
      <fieldset className="grid gap-1.5">
        <legend className="label mb-1.5">{t.dashboard.theme}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {THEMES.map((theme) => (
            <label
              key={theme}
              className="grid cursor-pointer gap-1.5 rounded-2xl border border-line p-2 text-sm transition hover:border-brand has-checked:border-brand has-checked:bg-brand-soft/40"
            >
              <input
                type="radio"
                name="theme"
                value={theme}
                defaultChecked={(campaign.theme ?? "plain") === theme}
                className="sr-only"
              />
              <span className="h-12 rounded-xl border border-line" style={{ background: SWATCHES[theme] }} />
              {t.themes[theme]}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
