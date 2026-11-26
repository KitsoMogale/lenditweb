import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { AreaForm } from "@/components/AdminForms";
export default async function Admin(){const access=await requireRole("ADMIN");if(access.status===401)redirect("/login");if(access.status===403)return <main className="inner"><h1>Access denied.</h1></main>;const [areas,count]=await Promise.all([prisma.serviceArea.findMany({where:{active:true},select:{name:true}}),prisma.item.count({where:{status:"PENDING_REVIEW"}})]);return <main className="inner"><div className="eyebrow"><span/> ADMINISTRATION</div><h1>Admin <em>overview.</em></h1><p>Active service area: {areas.map(a=>a.name).join(", ") || "Not configured"}</p>{!areas.length&&<AreaForm/>}<p>{count} listing(s) awaiting review.</p><Link className="button" href="/admin/listings">Review listings →</Link></main>}
