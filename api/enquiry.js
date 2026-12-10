import nodemailer from "nodemailer";
import { emailBody, validEnquiry } from "../src/enquiry.js";

const inbox = "ycremy2000@gmail.com";
const subject = "Kenya trip request | Voyageon Tours";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  const mediaType = req.headers["content-type"]?.split(";", 1)[0].trim().toLowerCase();
  if (mediaType !== "application/json") return res.status(415).end();
  const enquiry = req.body;
  if (!validEnquiry(enquiry)) return res.status(400).end();
  const { SMTP_HOST, SMTP_PORT = "587", SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const port = Number(SMTP_PORT);
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !SMTP_FROM || !Number.isInteger(port) || port < 1 || port > 65535) {
    return res.status(503).end();
  }

  try {
    const mail = nodemailer.createTransport({
      host: SMTP_HOST, port, secure: port === 465,
      requireTLS: true, auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
    });
    const delivery = await mail.sendMail({
      from: SMTP_FROM,
      to: inbox,
      replyTo: { address: enquiry.email },
      subject,
      text: emailBody(enquiry),
    });
    if (!delivery.accepted?.includes(inbox)) return res.status(502).end();
    return res.status(200).json({ sent: true });
  } catch {
    return res.status(502).end();
  }
}
