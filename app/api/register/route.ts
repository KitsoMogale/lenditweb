import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { registrationSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: "Enter a name, a valid email, and a password of 12 to 72 characters." }, { status: 400 });
  const { email, name, password } = parsed.data;
  try {
    await prisma.user.create({ data: { email, name, passwordHash: await hash(password, 12), roles: { create: { role: "CUSTOMER" } } } });
    return NextResponse.json({ message: "Account created. You can now sign in." }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Unable to create an account with these details." }, { status: 409 });
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Account creation is temporarily unavailable." }, { status: 500 });
  }
}
