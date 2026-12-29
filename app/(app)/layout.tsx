import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { Toaster } from "@/components/ui/sonner";
import { getViewer } from "@/lib/data/profile";
import { getI18n } from "@/lib/i18n/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ locale, t }, viewer] = await Promise.all([getI18n(), getViewer()]);

  if (!viewer.demo && !viewer.authenticated) {
    redirect("/login");
  }

  return (
    <>
      <AppShell
        t={t}
        locale={locale}
        demo={viewer.demo}
        player={viewer.player}
      >
        {children}
      </AppShell>
      <Toaster position="top-center" closeButton />
    </>
  );
}
