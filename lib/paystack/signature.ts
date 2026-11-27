import { createHmac, timingSafeEqual } from "node:crypto";
function equalsHex(expected:Buffer,signature:string){return /^[0-9a-f]{128}$/i.test(signature)&&timingSafeEqual(expected,Buffer.from(signature,"hex"));}
export function validWebhookSignature(raw:Buffer,headers:{modern:string|null;legacy:string|null},secrets:{webhook?:string;apiKey?:string},now=Math.floor(Date.now()/1000)){
 if(headers.modern){if(!secrets.webhook?.startsWith("whsec_"))return false;const parts=headers.modern.split(",").map(x=>x.trim());const timestamp=parts.find(x=>x.startsWith("t="))?.slice(2);if(!timestamp||!/^\d+$/.test(timestamp)||Math.abs(now-Number(timestamp))>300)return false;const expected=createHmac("sha512",secrets.webhook).update(`${timestamp}.`).update(raw).digest();return parts.filter(x=>x.startsWith("v1=")).some(x=>{const pair=x.slice(3);const colon=pair.indexOf(":");return colon>0&&/^whk_[A-Za-z0-9_-]+$/.test(pair.slice(0,colon))&&equalsHex(expected,pair.slice(colon+1));});}
 if(!secrets.apiKey?.startsWith("sk_test_")||!headers.legacy)return false;return equalsHex(createHmac("sha512",secrets.apiKey).update(raw).digest(),headers.legacy);
}
