import { z } from "zod";
export const DAILY_RATE_BASIS_POINTS=1000;
export const COMMISSION_BASIS_POINTS=500;
export const LOGISTICS_CENTS_PER_KM=500;
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(`${v}T00:00:00Z`);return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===v;});
export const datesSchema=z.object({itemId:z.string().uuid(),startDate:date,endDate:date}).refine(x=>x.startDate<=x.endDate,{message:"End date must be on or after start date"});
export const ruleSchema=z.object({dailyRateBasisPoints:z.literal(DAILY_RATE_BASIS_POINTS),commissionBasisPoints:z.literal(COMMISSION_BASIS_POINTS),logisticsFeeCents:z.number().int().min(0).max(10000000)});
export function calculateRental(value:number,start:string,end:string) {
 const days=(Date.parse(`${end}T00:00:00Z`)-Date.parse(`${start}T00:00:00Z`))/86400000+1;
 if(!Number.isInteger(days)||days<1||days>365)throw new Error("Choose a rental of 1 to 365 days.");
 if(!Number.isSafeInteger(value)||value<=0)throw new Error("Invalid replacement value.");
 const dailyFeeCents=Math.round(value*DAILY_RATE_BASIS_POINTS/10000),rentalFeeCents=dailyFeeCents*days,platformCommissionCents=Math.round(rentalFeeCents*COMMISSION_BASIS_POINTS/10000),ownerEarningsCents=rentalFeeCents-platformCommissionCents;
 if(!Number.isSafeInteger(rentalFeeCents)||rentalFeeCents>2147483647)throw new Error("Rental total exceeds the supported limit.");
 return {currency:"ZAR",replacementValueCents:value,dailyRateBasisPoints:DAILY_RATE_BASIS_POINTS,commissionBasisPoints:COMMISSION_BASIS_POINTS,days,dailyFeeCents,rentalFeeCents,platformCommissionCents,ownerEarningsCents};
}
// Complete quotes are intentionally unavailable until a trusted route distance is supplied by a real adapter.
export function calculatePrice(value:number,start:string,end:string,_legacyRule:{dailyRateBasisPoints:number;commissionBasisPoints:number;logisticsFeeCents:number}):ReturnType<typeof calculateRental>&{logisticsFeeCents:number;renterTotalCents:number} {
 calculateRental(value,start,end);
 throw new Error("Distance-based logistics is not configured.");
}
// Requests are closed until verified deposits and server-calculated route distances are implemented.
export function bookingEnabled(){return false;}
