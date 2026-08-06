"use client";
import { useState } from "react";
export function ContactForm() {
  const [status, setStatus] = useState(""); const [pending, setPending] = useState(false);
  return <form className="grid gap-5 sm:grid-cols-2" onSubmit={async (event) => { event.preventDefault(); setPending(true); setStatus(""); const form = new FormData(event.currentTarget); const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) }); const body = await response.json() as { message: string }; setStatus(body.message); setPending(false); if (response.ok) event.currentTarget.reset(); }}>
    <Input name="name" label="Name" /><Input name="email" label="Email" type="email" /><Input name="phone" label="Phone (optional)" type="tel" required={false} /><Input name="subject" label="Subject" /><div className="hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div><div className="sm:col-span-2"><label className="auth-label" htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" minLength={20} required rows={7} className="w-full rounded-lg border border-zinc-300 p-4 outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/20" /></div>{status && <p className="text-sm sm:col-span-2" role="status">{status}</p>}<button disabled={pending} className="btn-primary h-13 sm:col-span-2">{pending ? "Sending…" : "Send message"}</button>
  </form>;
}
function Input({ name, label, type = "text", required = true }: { name: string; label: string; type?: string; required?: boolean }) { return <div><label className="auth-label" htmlFor={`contact-${name}`}>{label}</label><input className="auth-input" id={`contact-${name}`} name={name} type={type} required={required} /></div>; }

