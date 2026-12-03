import nodemailer from "nodemailer";

export const senderAddress = () => process.env.EMAIL_FROM ?? process.env.SMTP_USER;

// Gmail with an app password by default; any SMTP host works, e.g. smtp.resend.com once there's a domain.
const transport =
  process.env.SMTP_PASSWORD &&
  nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD.replace(/\s/g, "") },
  });

async function send(to, subject, text) {
  if (!transport || !to) return console.info(`[email skipped] ${subject}`);
  await transport
    .sendMail({ from: `Darnic <${senderAddress()}>`, to, subject, text })
    .catch((error) => console.warn(`[email failed] ${subject}: ${error.message}`));
}

// Only "shipped" emails: it happens at most once per need, so take/release loops can't flood the NGO.
// `need` has the shape selected by NEED_WITH_CAMPAIGN in app/actions.js.
export function notifyOrg(need) {
  const campaign = need.beneficiaries.campaigns;
  const text = [
    `Campania: ${campaign.title}`,
    `Beneficiar: ${need.beneficiaries.alias}`,
    `Nevoie: ${need.item}`,
    "",
    `${process.env.NEXT_PUBLIC_SITE_URL}/ong/campanii/${campaign.id}`,
  ].join("\n");
  return send(campaign.organizations.email, `Colet expediat: ${need.item}`, text);
}

export function notifyAdmin(org) {
  const text = [`${org.name}`, `CIF: ${org.cif}`, `Telefon: ${org.phone ?? "-"}`, `E-mail: ${org.email}`].join("\n");
  return send(process.env.ADMIN_EMAIL, `ONG de verificat: ${org.name}`, text);
}
