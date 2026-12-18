"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { reachGoal } from "../../lib/metrikaGoals";
import { contacts } from "../../lib/contacts";
import { isContactPhone } from "../../lib/contactValidation";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;
    const data = new FormData(event.currentTarget);
    const phone = String(data.get("phone") ?? "").trim();
    if (!isContactPhone(phone)) {
      setError("Проверьте номер телефона. Укажите его вместе с кодом города или оператора.");
      return;
    }
    setError("");
    setStatus("sending");
    try {
      const response = await fetch("/api/send-contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone,
          comment: data.get("comment"),
          consent: data.has("consent"),
        }),
      });
      if (!response.ok) throw new Error("Contact request failed");
      setStatus("sent");
      reachGoal("lead_success");
    } catch {
      setError(`Не удалось отправить заявку. Попробуйте ещё раз или позвоните по номеру ${contacts.phone}.`);
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <p role="status" className="mt-6 rounded-xl bg-brand/10 p-5 font-semibold text-brand">
        Заявка отправлена. Мастер свяжется с вами для уточнения деталей.
      </p>
    );
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={submit} method="post">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-text-dark">
          Ваше имя
        </label>
        <input
          type="text"
          id="name"
          name="name"
          autoComplete="name"
          maxLength={100}
          placeholder="Иван Иванов"
          className="mt-1.5 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-dark placeholder:text-text-secondary/60 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </div>
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-text-dark">
          Телефон <span className="text-brand">*</span>
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          autoComplete="tel"
          maxLength={30}
          placeholder="+7 (___) ___-__-__"
          required
          className="mt-1.5 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-dark placeholder:text-text-secondary/60 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-text-dark">
          Опишите задачу
        </label>
        <textarea
          id="message"
          name="comment"
          maxLength={2000}
          rows={4}
          placeholder="Например: нужна установка кондиционера в спальню 18 м², район Мурино"
          className="mt-1.5 w-full resize-none rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-dark placeholder:text-text-secondary/60 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </div>
      <label className="flex items-start gap-3 text-sm text-text-secondary">
        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-brand" name="consent" required />
        <span>
          Соглашаюсь на обработку персональных данных в соответствии с{" "}
          <Link className="text-brand underline" href="/politika-konfidencialnosti" target="_blank" rel="noopener noreferrer">
            политикой конфиденциальности
          </Link>
        </span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand/90 disabled:opacity-60"
      >
        {status === "sending" ? "Отправляем…" : "Отправить заявку"}
      </button>
    </form>
  );
}
