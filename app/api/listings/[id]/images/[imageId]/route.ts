import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import { z } from "zod";
export async function GET(_request:Request,{params}:{params:Promise<{id:string;imageId:string}>}) {
 const {id,imageId}=await params; if(!z.string().uuid().safeParse(id).success || !z.string().uuid().safeParse(imageId).success) return new NextResponse(null,{status:404});
 const image=await prisma.itemImage.findFirst({where:{id:imageId,itemId:id},select:{data:true,contentType:true,kind:true,item:{select:{status:true,ownerId:true,serviceArea:{select:{active:true}}}}}});
 if(!image) return new NextResponse(null,{status:404});
 const published=image.kind==="PHOTO" && image.item.status==="APPROVED" && image.item.serviceArea.active;
 if(!published) {const user=await getCurrentUser(); if(!user || (user.id!==image.item.ownerId && !user.roles.some(r=>r.role==="ADMIN"))) return new NextResponse(null,{status:404});}
 return new NextResponse(new Uint8Array(image.data),{headers:{"Content-Type":image.contentType,"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store","Content-Disposition":"inline"}});
}
