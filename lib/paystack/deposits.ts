import { z } from "zod";
import { requireTestKey } from "./client";

export const depositReference = /^lendit-deposit-[a-f0-9-]{36}$/;
const headers = () => ({ Authorization: `Bearer ${requireTestKey()}`, "Content-Type": "application/json" });
async function paystack(path:string, options:RequestInit = {}) {
  const response = await fetch(`https://api.paystack.co${path}`, { ...options, headers: headers(), signal: AbortSignal.timeout(15000), cache:"no-store" });
  const payload:unknown = await response.json();
  if (!response.ok) throw new Error("Paystack request failed");
  return payload;
}
export async function initializeDeposit(email:string, reference:string, amountCents:number, callback:string) {
  const body = await paystack("/transaction/initialize", { method:"POST", body:JSON.stringify({email, reference, amount:amountCents, currency:"ZAR", callback_url:callback}) });
  const parsed = z.object({status:z.literal(true),data:z.object({reference:z.string(),authorization_url:z.string().url()})}).parse(body);
  const url = new URL(parsed.data.authorization_url);
  if (parsed.data.reference !== reference || url.protocol !== "https:" || url.hostname !== "checkout.paystack.com") throw new Error("Invalid checkout response");
  return url.href;
}
export async function verifyDeposit(reference:string, amountCents:number) {
  if (!depositReference.test(reference)) throw new Error("Invalid reference");
  const body = await paystack(`/transaction/verify/${encodeURIComponent(reference)}`);
  const result = z.object({status:z.literal(true),data:z.object({reference:z.string(),status:z.string(),domain:z.string(),amount:z.number(),currency:z.string()})}).parse(body).data;
  return result.reference === reference && result.status === "success" && result.domain === "test" && result.amount === amountCents && result.currency === "ZAR";
}
export async function initiateRefund(transaction:string, reference:string) {
  await paystack("/refund", {method:"POST", body:JSON.stringify({transaction,reference})});
}
export async function refundStatus(reference:string, amountCents:number) {
  const body = await paystack(`/refund?reference=${encodeURIComponent(reference)}`);
  const parsed = z.object({status:z.literal(true),data:z.array(z.object({reference:z.string(),status:z.string(),domain:z.string(),amount:z.number(),currency:z.string()}))}).parse(body);
  const match=parsed.data.find(r => r.reference===reference && r.domain==="test" && r.amount===amountCents && r.currency==="ZAR");
  return match?.status ?? null;
}
