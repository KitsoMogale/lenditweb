import { PrismaClient } from '@prisma/client';
const email=process.argv[2]?.trim().toLowerCase();
if(!email){console.error('Usage: node --env-file=.env scripts/grant-admin.mjs <existing-user-email>');process.exit(1);}
const prisma=new PrismaClient();
try {const user=await prisma.user.findUnique({where:{email},select:{id:true}});if(!user){console.error('Account not found. Register the account first.');process.exitCode=1;}else{await prisma.$transaction(async tx=>{await tx.userRole.upsert({where:{userId_role:{userId:user.id,role:'ADMIN'}},create:{userId:user.id,role:'ADMIN'},update:{}});await tx.auditLog.create({data:{action:'ADMIN_BOOTSTRAP',entityType:'User',entityId:user.id}});});console.log('Admin role granted. The bootstrap action was recorded.');}} finally {await prisma.$disconnect();}
