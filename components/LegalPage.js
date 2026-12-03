import { senderAddress } from "@/lib/email";
import { getT } from "@/lib/i18n";

export default async function LegalPage({ page }) {
  const t = await getT();
  const { title, sections } = t.legal.pages[page];
  const contact = senderAddress();

  return (
    <article className="mx-auto grid max-w-2xl gap-6 pt-12">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      {sections.map(([heading, text]) => (
        <section key={heading} className="grid gap-2">
          <h2 className="text-xl font-semibold">{heading}</h2>
          <p className="text-muted">{text}</p>
        </section>
      ))}
      {contact && (
        <p className="text-sm">
          {t.legal.contact}:{" "}
          <a href={`mailto:${contact}`} className="link">
            {contact}
          </a>
        </p>
      )}
    </article>
  );
}
