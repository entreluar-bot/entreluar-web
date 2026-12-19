"use client";

import { FormEvent, useState } from "react";
import { getCampaignContext } from "./CampaignTracker";

type NewsletterSignupProps = {
  source: string;
  compact?: boolean;
  buttonLabel?: string;
};

export default function NewsletterSignup({ source, compact = false, buttonLabel = "Quero ficar por dentro" }: NewsletterSignupProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const subscribe = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, ...getCampaignContext() }),
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Não consegui concluir o cadastro.");
      setEmail("");
      setMessage(data.message || "Pronto! Agora você fica por dentro dos emails e convites da Entreluar. ✨");
    } catch {
      setError("Não consegui confirmar seu email. Tente novamente em instantes.");
    } finally {
      setLoading(false);
    }
  };

  if (message) return <p className="newsletter-message" role="status">{message}</p>;

  return (
    <div className="min-w-0">
      <form onSubmit={subscribe} className={compact ? "mt-5 grid gap-2" : "newsletter-inline-form"}>
        <label className="sr-only" htmlFor={`newsletter-email-${source}`}>Seu email</label>
        <input
          id={`newsletter-email-${source}`}
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          placeholder="Seu melhor email"
          autoComplete="email"
          required
          className="min-w-0 flex-1 px-4"
        />
        <button type="submit" disabled={loading} className="newsletter-submit">{loading ? "…" : buttonLabel}</button>
      </form>
      {error && <p className="mt-2 text-sm" role="alert">{error}</p>}
    </div>
  );
}
