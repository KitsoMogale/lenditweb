import { prisma } from "@/lib/db";
import { calculatePrice } from "./pricing";
export async function quote(itemId:string,startDate:string,endDate:string,renterId:string){
 const [item,rule]=await Promise.all([prisma.item.findFirst({where:{id:itemId,status:"APPROVED",serviceArea:{active:true}},select:{id:true,ownerId:true,replacementValueCents:true,availableFrom:true,availableUntil:true}}),prisma.pricingRule.findFirst({where:{active:true}})]);
 if(!item||!item.availableFrom||!item.availableUntil)throw new Error("Item is not available.");
 if(item.ownerId===renterId)throw new Error("You cannot rent your own item.");
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Johannesburg",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 if(startDate<today||startDate<item.availableFrom.toISOString().slice(0,10)||endDate>item.availableUntil.toISOString().slice(0,10))throw new Error("Dates are outside the item's available period.");
 const deposit=await prisma.securityDeposit.findFirst({where:{renterId,status:"VERIFIED",provider:"PAYSTACK_LIVE",currency:"ZAR",verifiedAt:{not:null},amountCents:{gte:item.replacementValueCents}},select:{id:true}});
 if(!deposit)throw new Error("A verified security deposit covering the item value is required.");
 const active=await prisma.booking.count({where:{renterId,status:{in:["REQUESTED","AWAITING_PAYMENT","PAID_CONFIRMED"]}}});
 if(active)throw new Error("Only one active rental request is allowed.");
 if(!rule)throw new Error("Pricing is not configured yet.");
 const price=calculatePrice(item.replacementValueCents,startDate,endDate,rule);return {item,rule,price};
}
