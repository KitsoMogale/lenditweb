import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/authorization";
import { signOut } from "@/auth";
export default async function Dashboard() { const user=await getCurrentUser(); if(!user) redirect("/login"); return <main className="inner"><div className="eyebrow"><span/> YOUR ACCOUNT</div><h1>Welcome, <em>{user.name || "there"}.</em></h1><p className="lead">Your rental and listing activity will appear here as the marketplace launches.</p><p><Link className="button" href="/dashboard/rentals">Your booking requests →</Link></p><p><Link className="button" href="/dashboard/listings">Your listings →</Link></p><form action={async()=>{"use server"; await signOut({redirectTo:"/"});}}><button className="button">Sign out</button></form></main> }
