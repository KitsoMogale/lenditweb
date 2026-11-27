import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getCurrentUser } from "@/lib/authorization";
import { isSameOrigin } from "@/lib/marketplace/validation";
import { prisma } from "@/lib/db";
import { requireTestKey } from "@/lib/paystack/client";
import { initializeDeposit, verifyDeposit, initiateRefund, refundStatus } from "@/lib/paystack/deposits";

const input=z.discriminatedUnion("action",[
  z.object({action:z.literal("fund"),amountCents:z.number().int().min(1000).max(10000000)}),
  z.object({action:z.enum(["verify","withdraw","refresh"]),id:z.string().uuid()})
]);

export async function POST(request:Request) {
  const user=await getCurrentUser();
  if(!user) return NextResponse.json({error:"Sign in required."},{status:401});
  if(!isSameOrigin(request)) return NextResponse.json({error:"Invalid origin."},{status:403});
  try { requireTestKey(); } catch { return NextResponse.json({error:"Deposit testing is unavailable."},{status:503}); }
  let raw:unknown; try { raw=await request.json(); } catch { return NextResponse.json({error:"Invalid request."},{status:400}); }
  const parsed=input.safeParse(raw);
  if(!parsed.success) return NextResponse.json({error:"Invalid deposit request."},{status:400});
  const data=parsed.data;
  if(data.action==="fund") {
    let callback:URL;
    try { callback=new URL(process.env.AUTH_URL||"http://localhost:3000"); if(!["localhost","127.0.0.1"].includes(callback.hostname)||!["http:","https:"].includes(callback.protocol)) throw new Error(); callback.pathname="/deposits"; callback.search=""; callback.hash=""; }
    catch { return NextResponse.json({error:"Configure a local AUTH_URL for testing."},{status:503}); }
    const reference=`lendit-deposit-${randomUUID()}`;
    const deposit=await prisma.securityDeposit.create({data:{renterId:user.id,amountCents:data.amountCents,provider:"PAYSTACK_TEST",providerReference:reference}});
    try { const url=await initializeDeposit(user.email,reference,data.amountCents,callback.href); return NextResponse.json({url}); }
    catch { return NextResponse.json({error:`Checkout could not be started. Check Paystack before retrying; deposit ${deposit.id} remains pending.`},{status:502}); }
  }
  const deposit=await prisma.securityDeposit.findFirst({where:{id:data.id,renterId:user.id,provider:"PAYSTACK_TEST"}});
  if(!deposit) return NextResponse.json({error:"Deposit not found."},{status:404});
  if(data.action==="verify") {
    if(deposit.status!=="PENDING") return NextResponse.json({error:"This deposit is not awaiting verification."},{status:409});
    try {
      if(!await verifyDeposit(deposit.providerReference,deposit.amountCents)) return NextResponse.json({error:"Payment has not been confirmed."},{status:409});
      await prisma.$transaction(async tx=>{const updated=await tx.securityDeposit.updateMany({where:{id:deposit.id,status:"PENDING"},data:{status:"VERIFIED",verifiedAt:new Date()}});if(updated.count) await tx.auditLog.create({data:{actorId:user.id,action:"TEST_DEPOSIT_VERIFIED",entityType:"SecurityDeposit",entityId:deposit.id}});});
      return NextResponse.json({ok:true});
    } catch { return NextResponse.json({error:"Could not verify this payment with Paystack."},{status:502}); }
  }
  if(data.action==="withdraw") {
    const reference=`lendit-refund-${randomUUID()}`;
    const reserved=await prisma.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${user.id}::uuid FOR UPDATE`;
      const blocked=await tx.booking.count({where:{renterId:user.id,status:{notIn:["CANCELLED","PAYMENT_FAILED"]}}});
      if(blocked) return false;
      const updated=await tx.securityDeposit.updateMany({where:{id:deposit.id,renterId:user.id,provider:"PAYSTACK_TEST",status:"VERIFIED"},data:{status:"REFUND_PENDING",refundReference:reference,refundStatus:"initiating"}});
      if(updated.count) await tx.auditLog.create({data:{actorId:user.id,action:"TEST_DEPOSIT_REFUND_REQUESTED",entityType:"SecurityDeposit",entityId:deposit.id}});
      return updated.count===1;
    });
    if(!reserved) return NextResponse.json({error:"Withdrawal is unavailable while a rental is active or awaiting clearance, or this deposit is already being withdrawn."},{status:409});
    try { await initiateRefund(deposit.providerReference,reference); return NextResponse.json({ok:true}); }
    catch { return NextResponse.json({error:"The refund outcome is uncertain. Refresh its status or contact support; do not start another refund."},{status:502}); }
  }
  if(deposit.status!=="REFUND_PENDING"||!deposit.refundReference) return NextResponse.json({error:"No refund is awaiting confirmation."},{status:409});
  try {
    const status=await refundStatus(deposit.refundReference,deposit.amountCents);
    if(!status) return NextResponse.json({error:"Paystack has not confirmed this refund. Contact support if it remains unresolved."},{status:409});
    await prisma.$transaction(async tx=>{const updated=await tx.securityDeposit.updateMany({where:{id:deposit.id,status:"REFUND_PENDING",refundReference:deposit.refundReference},data:{refundStatus:status,...(status==="processed"?{status:"REFUNDED" as const}:{})}});if(updated.count&&status==="processed")await tx.auditLog.create({data:{actorId:user.id,action:"TEST_DEPOSIT_REFUNDED",entityType:"SecurityDeposit",entityId:deposit.id}});});
    return NextResponse.json({ok:true,status});
  } catch { return NextResponse.json({error:"Could not check the refund with Paystack."},{status:502}); }
}
