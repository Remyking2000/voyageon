import nodemailer from "nodemailer";
import { emailBody, inbox, subject, validEnquiry } from "../src/enquiry.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  if (!req.headers["content-type"]?.startsWith("application/json")) return res.status(415).end();
  const enquiry = req.body;
  if (!validEnquiry(enquiry)) return res.status(400).end();
  const { SMTP_HOST, SMTP_PORT = "587", SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) return res.status(503).end();
  try {
    const mail = nodemailer.createTransport({
      host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_PORT === "465",
      requireTLS: true, auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    const delivery = await mail.sendMail({ from: SMTP_FROM, to: inbox, replyTo: enquiry.email, subject, text: emailBody(enquiry) });
    if (!delivery.accepted?.includes(inbox)) return res.status(502).end();
    return res.status(200).json({ sent: true });
  } catch {
    return res.status(502).end();
  }
}
