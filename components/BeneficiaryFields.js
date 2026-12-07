export default function BeneficiaryFields({ t, beneficiary = {} }) {
  return (
    <>
      <label className="label">
        {t.dashboard.alias}
        <span className="hint">{t.dashboard.aliasHint}</span>
        <input name="alias" required defaultValue={beneficiary.alias} className="input" />
      </label>
      <label className="label">
        {t.dashboard.story}
        <textarea name="story" rows={3} defaultValue={beneficiary.story ?? ""} className="input" />
      </label>
    </>
  );
}
