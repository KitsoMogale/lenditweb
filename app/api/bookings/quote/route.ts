import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/authorization";
import { isSameOrigin } from "@/lib/marketplace/validation";
import { bookingEnabled, datesSchema } from "@/lib/booking/pricing";
import { quote } from "@/lib/booking/quote";
export async function POST(request:Request){if(!bookingEnabled())return NextResponse.json({error:"Booking requests are not open."},{status:503});const user=await getCurrentUser();if(!user)return NextResponse.json({error:"Sign in required."},{status:401});if(!isSameOrigin(request))return NextResponse.json({error:"Invalid origin."},{status:403});let body:unknown;try{body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});}const parsed=datesSchema.safeParse(body);if(!parsed.success)return NextResponse.json({error:"Choose valid rental dates."},{status:400});try{const {price,rule}=await quote(parsed.data.itemId,parsed.data.startDate,parsed.data.endDate,user.id);return NextResponse.json({price,ruleId:rule.id});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to quote."},{status:400});}}
