"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
export default function Login() {
 const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
 async function submit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(""); const data=new FormData(event.currentTarget); try { const result=await signIn("credentials",{email:data.get("email"),password:data.get("password"),redirect:false}); if(result?.error) setError("Email or password is incorrect."); else window.location.assign("/dashboard"); } catch { setError("Sign-in is temporarily unavailable."); } finally { setBusy(false); } }
 return <main className="inner auth-page"><div className="eyebrow"><span/> WELCOME BACK</div><h1>Sign <em>in.</em></h1><form onSubmit={submit} className="auth-form"><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label>{error && <p role="alert">{error}</p>}<button className="button" disabled={busy}>{busy?"Signing in…":"Sign in →"}</button></form><p>New to Lendit? <Link className="inline-link" href="/register">Create an account →</Link></p></main>
}
