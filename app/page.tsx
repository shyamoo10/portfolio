import { connection } from "next/server";
import { Suspense } from "react";
import TerminalApp from "@/components/TerminalApp";
import { TerminalLoading } from "@/components/Loading";
import { getSiteData } from "@/lib/data";

async function LiveTerminal() {
  await connection();
  const data = await getSiteData();
  return <TerminalApp data={data} />;
}

export default function Home() {
  return (
    <Suspense fallback={<TerminalLoading />}>
      <LiveTerminal />
    </Suspense>
  );
}
