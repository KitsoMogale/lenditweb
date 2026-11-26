import { NextResponse } from "next/server";
// Local password registration is retired. New accounts use Firebase Authentication.
export async function POST(){return NextResponse.json({error:"Register through Firebase."},{status:410});}
