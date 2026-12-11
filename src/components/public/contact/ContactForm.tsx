"use client";

import { useState, type FormEvent } from "react";
import { buttonClass } from "../ui/button";

const topics = ["Booking help", "Payments & refunds", "Join as a doctor", "Partner with us", "Feedback", "Something else"];

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20";

/** Dummy contact form: validates in the browser and shows a success message. Nothing is sent yet. */
export function ContactForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSentTo(String(data.get("name") || "there"));
    event.currentTarget.reset();
  }

  if (sentTo) {
    return (
      <div role="status" className="rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200">
        <span aria-hidden="true" className="text-4xl">✅</span>
        <h3 className="mt-3 text-xl font-semibold text-slate-900">Thanks, {sentTo}!</h3>
        <p className="mt-2 text-slate-600">Your message has been received. Our care team will get back to you within 2 working hours.</p>
        <button type="button" onClick={() => setSentTo(null)} className={buttonClass("secondary", "mt-6")}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="name" className="text-sm font-medium text-slate-700">Full name</label>
        <input id="name" name="name" required autoComplete="name" placeholder="Your name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="phone" className="text-sm font-medium text-slate-700">Phone number</label>
        <input id="phone" name="phone" type="tel" required autoComplete="tel" pattern="[0-9+\s-]{10,15}" placeholder="+91 98765 43210" className={inputClass} />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-medium text-slate-700">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputClass} />
      </div>
      <div>
        <label htmlFor="topic" className="text-sm font-medium text-slate-700">Topic</label>
        <select id="topic" name="topic" required defaultValue="" className={inputClass}>
          <option value="" disabled>Choose a topic</option>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className="text-sm font-medium text-slate-700">Message</label>
        <textarea id="message" name="message" required rows={5} placeholder="How can we help?" className={inputClass} />
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">By sending this form you agree to be contacted about your request.</p>
        <button type="submit" className={buttonClass("primary", "w-full sm:w-auto")}>
          Send message
        </button>
      </div>
    </form>
  );
}
