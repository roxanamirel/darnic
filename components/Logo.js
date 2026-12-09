// Two circles, donor and NGO; the lens is where they meet.
export default function Logo({ className }) {
  return (
    <svg viewBox="4 10 40 28" className={className} aria-hidden="true">
      <circle cx="18" cy="24" r="14" fill="var(--logo-left)" />
      <circle cx="30" cy="24" r="14" fill="var(--logo-right, var(--brand))" />
      <path d="M24 11.35A14 14 0 0 1 24 36.65A14 14 0 0 1 24 11.35Z" fill="var(--logo-meet)" />
    </svg>
  );
}
