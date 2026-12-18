import { isContactPhone } from "../../../lib/contactValidation";
import { NextResponse } from "next/server";
import { contacts } from "../../../lib/contacts";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isContactPhone(body?.phone) || body.consent !== true ||
      typeof body.name !== "string" || body.name.length > 100 ||
      typeof body.comment !== "string" || body.comment.length > 2000) {
    return NextResponse.json({ message: "Проверьте данные заявки и согласие на обработку." }, { status: 400 });
  }
  const name = body.name.replace(/[\r\n]+/g, " ").trim();
  const phone = body.phone.trim();
  const comment = body.comment.trim();

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_EMAIL_TO || contacts.email;
  const from = process.env.ORDER_EMAIL_FROM || "Климат 365 <onboarding@resend.dev>";

  if (!apiKey) {
    return NextResponse.json({ message: "Отправка не настроена." }, { status: 500 });
  }

  const lines = [
    `Имя: ${name || "не указано"}`,
    `Телефон: ${phone}`,
    `Комментарий: ${comment || "—"}`,
  ].join("\n");

  const html = `
    <h2 style="font-family:Arial,sans-serif">Новая заявка с сайта ${contacts.companyName}</h2>
    <table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      <tr><td style="padding:6px 12px;color:#555">Имя</td><td style="padding:6px 12px;font-weight:bold">${escapeHtml(name || "не указано")}</td></tr>
      <tr><td style="padding:6px 12px;color:#555">Телефон</td><td style="padding:6px 12px;font-weight:bold">${escapeHtml(phone)}</td></tr>
      <tr><td style="padding:6px 12px;color:#555">Комментарий</td><td style="padding:6px 12px">${escapeHtml(comment || "—")}</td></tr>
    </table>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: `Заявка с сайта — ${name || phone}`,
      text: lines,
      html,
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);

  if (!res?.ok) {
    return NextResponse.json({ message: "Ошибка отправки." }, { status: 502 });
  }

  return NextResponse.json({ message: "Заявка отправлена." });
}
