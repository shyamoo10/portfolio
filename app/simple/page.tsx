import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import SimpleView from "@/components/SimpleView";
import { SimpleLoading } from "@/components/Loading";
import { getSiteData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Shyam Raj | DevOps & Backend Engineer - Simple View",
  description:
    "Shyam Raj | DevOps & Backend Engineer. I build reliable backends and automate how they ship.",
  alternates: { canonical: "/simple" },
};

async function LiveSimpleView() {
  await connection();
  const data = await getSiteData();
  return <SimpleView data={data} />;
}

export default function SimplePage() {
  return (
    <Suspense fallback={<SimpleLoading />}>
      <LiveSimpleView />
    </Suspense>
  );
}
