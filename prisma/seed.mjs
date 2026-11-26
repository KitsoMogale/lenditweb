import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
try {
  for (const category of [{slug:"clothing",name:"Clothing"},{slug:"tools",name:"Tools"}]) await prisma.category.upsert({where:{slug:category.slug},update:{name:category.name},create:category});
  console.log("Categories seeded. Configure a service area and pricing before launch.");
} finally { await prisma.$disconnect(); }
