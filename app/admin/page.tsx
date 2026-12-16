import { redirect } from "next/navigation";
import AdminLoader from "@/components/admin/AdminLoader";
import { getServerClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await getServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      redirect("/admin/login");
    }
    const { data: adminRow } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!adminRow) {
      await supabase.auth.signOut();
      redirect("/admin/login?error=not_allowed");
    }
  }
  return <AdminLoader />;
}
