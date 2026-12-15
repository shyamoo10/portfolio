import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import SimpleView from "@/components/SimpleView";
import { getSiteData } from "@/lib/data";
import { DEFAULT_SITE_DATA } from "@/lib/defaults";

export const metadata: Metadata = {
  title: "Shyam Raj | DevOps & Backend Engineer - Simple View",
  description:
    "Shyam Raj | DevOps & Backend Engineer. I build reliable backends and automate how they ship.",
};

async function LiveSimpleView() {
  await connection();
  const data = await getSiteData();
  return <SimpleView data={data} />;
}

export default function SimplePage() {
  return (
    <Suspense fallback={<SimpleView data={DEFAULT_SITE_DATA} />}>
      <LiveSimpleView />
    </Suspense>
  );
}
