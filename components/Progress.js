export default function Progress({ done, total, label }) {
  return (
    <div className="grid gap-1.5">
      <div className="progress" role="progressbar" aria-valuenow={done} aria-valuemax={total} aria-label={label}>
        <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>
      <span className="text-xs font-medium text-muted">{label}</span>
    </div>
  );
}
