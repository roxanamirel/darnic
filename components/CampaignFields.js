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
    </>
  );
}
