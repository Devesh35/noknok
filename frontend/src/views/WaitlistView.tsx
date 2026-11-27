"use client";

import { useState, type FormEvent } from "react";
import { joinLaunchWaitlist } from "@/api";
import { Logo } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Input } from "@/components/Field";
import { CheckIcon } from "@/components/icons";
import { toast } from "@/lib/toast";

const PERKS = [
  "Be first in when NokNok opens in your city",
  "Early hosts get a founding badge on their profile",
  "One text when it's ready. No spam, ever.",
];

// Pre-launch sign-up: name and phone are required, email is optional.
export function WaitlistView() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const errors = {
    name: name.trim() ? "" : "Enter your name",
    phone: /^\d{10}$/.test(phone) ? "" : "Enter a 10-digit phone number",
    email: !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Enter a valid email",
  };
  const show = (error: string) => (submitted && error ? error : undefined);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (errors.name || errors.phone || errors.email || busy) return;
    setBusy(true);
    const result = await joinLaunchWaitlist({ name: name.trim(), phone, email: email.trim() });
    setBusy(false);
    if (!result.ok) {
      toast(result.message);
      return;
    }
    setDone(true);
  };

  return (
    <div className="stagger mx-auto w-full max-w-md px-4 py-8 md:my-12 md:rounded-[2rem] md:border md:border-line md:bg-surface/60 md:p-8 md:shadow-xl md:shadow-brand-600/10 md:backdrop-blur-xl">
      <Logo className="text-2xl" />

      {done ? (
        <div className="mt-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckIcon className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink">You&apos;re on the list</h1>
          <p className="mt-2 text-sm text-soft">
            Thanks, {name.trim().split(" ")[0]}. We&apos;ll text +91 {phone} the moment NokNok is ready.
          </p>
        </div>
      ) : (
        <>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-ink">
            Something to do, with the right people.
          </h1>
          <p className="mt-2 text-sm text-soft">
            NokNok is almost ready. Leave your number and we&apos;ll let you in the day it launches.
          </p>

          <ul className="mt-5 space-y-2">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2 text-sm text-body">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                {perk}
              </li>
            ))}
          </ul>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            <Input
              label="Name"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={show(errors.name)}
            />
            <Input
              label="Phone"
              prefix="+91"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={phone}
              onChange={(event) => setPhone(event.target.value.replace(/\D/g, ""))}
              error={show(errors.phone)}
            />
            <Input
              label="Email (optional)"
              type="email"
              autoComplete="email"
              maxLength={120}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={show(errors.email)}
            />
            <Button type="submit" loading={busy} className="w-full">
              Join the waitlist
            </Button>
          </form>
          <p className="mt-4 text-center text-xs text-faint">
            We only use this to tell you when the app is live.
          </p>
        </>
      )}
    </div>
  );
}
