"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form className="mt-5" onSubmit={async (event) => {
      event.preventDefault(); setPending(true); setMessage("");
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), source: "footer" }) });
      const body = await response.json() as { message: string };
      setMessage(body.message); setPending(false);
      if (response.ok) event.currentTarget.reset();
    }}>
      <div className="flex">
        <label className="sr-only" htmlFor="newsletter-email">Email address</label>
        <input id="newsletter-email" name="email" required type="email" placeholder="Your email address" className="h-11 min-w-0 flex-1 rounded-l-lg border border-zinc-700 bg-zinc-900 px-3 text-sm outline-none focus:border-red-600" />
        <button disabled={pending} className="rounded-r-lg bg-red-700 px-4 text-xs font-black uppercase transition hover:bg-red-800 disabled:opacity-60">{pending ? "Sending…" : "Subscribe"}</button>
      </div>
      {message && <p className="mt-2 text-xs text-zinc-300" role="status">{message}</p>}
    </form>
  );
}
