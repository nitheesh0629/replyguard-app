import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardNav from "@/components/DashboardNav";
import { SessionProvider } from "next-auth/react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  return (
    <SessionProvider session={session}>
      <div className="flex min-h-screen bg-slate-50">
        <DashboardNav />
        <main className="flex-1 lg:ml-64 min-h-screen">
          {children}
        </main>
      </div>
    </SessionProvider>
  );
}
