export function logisticsFeeCents(distanceMetres:number):number {
 if(!Number.isSafeInteger(distanceMetres)||distanceMetres<0)throw new Error("Distance must be a non-negative whole number of metres.");
 const fee=Math.round(distanceMetres*500/1000);
 if(!Number.isSafeInteger(fee)||fee>2147483647)throw new Error("Logistics charge exceeds the supported limit.");
 return fee;
}
export function depositCoversValue(verifiedAvailableCents:number,itemValueCents:number):boolean {
 return Number.isSafeInteger(verifiedAvailableCents)&&verifiedAvailableCents>=0&&Number.isSafeInteger(itemValueCents)&&itemValueCents>0&&verifiedAvailableCents>=itemValueCents;
}
