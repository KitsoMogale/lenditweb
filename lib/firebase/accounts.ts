import { prisma } from "@/lib/db";
export async function resolveFirebaseAccount(claims:{uid:string;email:string;name?:unknown}) {
 const email=claims.email.trim().toLowerCase();
 const existing=await prisma.user.findUnique({where:{firebaseUid:claims.uid}});
 if(existing)return {id:existing.id,name:existing.name,email:existing.email};
 // An email match alone cannot transfer control of an existing account.
 if(await prisma.user.findUnique({where:{email}}))return null;
 try {const created=await prisma.user.create({data:{firebaseUid:claims.uid,email,name:typeof claims.name==="string"?claims.name.slice(0,100):null,roles:{create:{role:"CUSTOMER"}}}});return {id:created.id,name:created.name,email:created.email};}catch{return null;}
}
