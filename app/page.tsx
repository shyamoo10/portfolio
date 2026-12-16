import { connection } from "next/server";
import { Suspense } from "react";
import TerminalApp from "@/components/TerminalApp";
import { getSiteData } from "@/lib/data";
import { DEFAULT_SITE_DATA } from "@/lib/defaults";

async function LiveTerminal() {
  await connection();
  const data = await getSiteData();
  return <TerminalApp data={data} />;
}

export default function Home() {
  return (
    <Suspense fallback={<TerminalApp data={DEFAULT_SITE_DATA} />}>
      <LiveTerminal />
    </Suspense>
  );
}
