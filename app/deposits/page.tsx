import { notFound,redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import Deposits from "@/components/Deposits";
export const dynamic="force-dynamic";
export default async function DepositPage(){
 if(process.env.NODE_ENV==="production")notFound();
 const user=await getCurrentUser(); if(!user)redirect("/login");
 const deposits=await prisma.securityDeposit.findMany({where:{renterId:user.id,provider:"PAYSTACK_TEST"},orderBy:{createdAt:"desc"},select:{id:true,amountCents:true,status:true,refundStatus:true}});
 return <main className="inner"><div className="eyebrow"><span/> DEVELOPMENT · TEST MODE</div><h1>Test your <em>deposit.</em></h1><p className="lead">Use Paystack test details. No real money moves, and test deposits cannot be used for bookings.</p><p>After checkout, verify the payment here. You can then request a full refund and refresh its status. Withdrawals are blocked while a rental is active or awaiting clearance.</p><Deposits deposits={deposits}/></main>;
}
