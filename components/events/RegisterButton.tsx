"use client";

import { OPEN_REGISTRATION } from "@/components/events/RegistrationModal";

// "Register now": opens the registration window on this page. The href is the fallback when JavaScript is off.
export default function RegisterButton({
  href,
  label = "Register now",
  variant = "gold",
  className = "",
}: {
  href: string;
  label?: string;
  variant?: "gold" | "dark";
  className?: string;
}) {
  const style =
    variant === "gold"
      ? { backgroundColor: "#F5B731", color: "#0a0a0a" }
      : { backgroundColor: "#0a0a0a", color: "#ffffff" };
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(ev) => {
        ev.preventDefault();
        window.dispatchEvent(new Event(OPEN_REGISTRATION));
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-black shadow-lg transition-transform hover:-translate-y-0.5 ${className}`}
      style={style}
    >
      {label}
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
      </svg>
    </a>
  );
}
