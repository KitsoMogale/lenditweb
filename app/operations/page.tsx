import { redirect } from "next/navigation";
import { requireRole } from "@/lib/authorization";
export default async function Operations(){const access=await requireRole("STAFF"); if(access.status===401) redirect("/login"); if(access.status===403) return <main className="inner"><h1>Access denied.</h1><p>This area is restricted to operations staff.</p></main>; return <main className="inner"><h1>Operations <em>jobs.</em></h1><p>Assigned jobs will appear here when logistics is available.</p></main>}
