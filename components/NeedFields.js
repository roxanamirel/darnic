export default function NeedFields({ t, need = {} }) {
  return (
    <>
      <select
        name="category"
        required
        defaultValue={need.category}
        className="input sm:col-span-2"
        aria-label={t.dashboard.category}
      >
        {Object.entries(t.categories).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <input
        name="item"
        required
        defaultValue={need.item}
        placeholder={t.dashboard.itemHint}
        className="input sm:col-span-4"
      />
      <select
        name="age_group"
        defaultValue={need.age_group ?? ""}
        className="input sized sm:col-span-2"
        aria-label={t.dashboard.ageGroup}
      >
        <option value="">{t.dashboard.ageGroup}: —</option>
        <option value="child">{t.ageGroups.child}</option>
        <option value="adult">{t.ageGroups.adult}</option>
      </select>
      <input
        name="size"
        defaultValue={need.size ?? ""}
        placeholder={t.dashboard.sizeLabel}
        className="input sized sm:col-span-2"
      />
      <select
        name="condition"
        defaultValue={need.condition ?? "new"}
        className="input sm:col-span-2"
        aria-label={t.dashboard.condition}
      >
        {Object.entries(t.conditions).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <input
        name="quantity"
        type="number"
        min="1"
        defaultValue={need.quantity ?? 1}
        aria-label={t.dashboard.quantity}
        className="input"
      />
    </>
  );
}
