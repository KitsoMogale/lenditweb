import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { isSameOrigin, reviewSchema } from "@/lib/marketplace/validation";
import { z } from "zod";
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}) {
 const access=await requireRole("ADMIN"); if(!access.user) return NextResponse.json({error:"Access denied."},{status:access.status});
 if(!isSameOrigin(request)) return NextResponse.json({error:"Invalid origin."},{status:403});
 const {id}=await params; if(!z.string().uuid().safeParse(id).success) return NextResponse.json({error:"Not found."},{status:404});
 let body:unknown; try {body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});} const parsed=reviewSchema.safeParse(body); if(!parsed.success) return NextResponse.json({error:"Enter a verified value and review notes."},{status:400});
 const result=await prisma.$transaction(async tx=>{const updated=await tx.item.updateMany({where:{id,status:"PENDING_REVIEW"},data:{status:parsed.data.decision,replacementValueCents:parsed.data.verifiedValueCents,reviewNotes:parsed.data.notes,reviewedAt:new Date(),reviewedById:access.user!.id}}); if(updated.count) await tx.auditLog.create({data:{actorId:access.user!.id,action:`LISTING_${parsed.data.decision}`,entityType:"Item",entityId:id}}); return updated.count;});
 if(!result) return NextResponse.json({error:"Listing is no longer awaiting review."},{status:409}); return NextResponse.json({ok:true});
}
