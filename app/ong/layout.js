import { signOut } from "@/app/ong/actions";
import { getT } from "@/lib/i18n";
import { requireUser } from "@/lib/supabase";

export default async function OrgLayout({ children }) {
  const [, t] = await Promise.all([requireUser(), getT()]);
  return (
    <>
      <form action={signOut} className="flex justify-end py-6 text-sm">
        <button className="link">{t.nav.signOut}</button>
      </form>
      {children}
    </>
  );
}
