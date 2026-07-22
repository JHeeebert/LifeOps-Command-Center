import { notFound } from "next/navigation";
import { CommandCenter } from "@/components/command-center";
import { pillarIds } from "@/lib/schema";
export default async function PillarPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; if (!pillarIds.includes(id as never)) notFound(); return <CommandCenter initialPillar={id} />; }
