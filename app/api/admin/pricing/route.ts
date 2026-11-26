import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authorization";
export async function POST(){const access=await requireRole("ADMIN");if(!access.user)return NextResponse.json({error:"Access denied."},{status:access.status});return NextResponse.json({error:"Pricing configuration is unavailable while distance-based logistics and deposits are being implemented."},{status:503});}
