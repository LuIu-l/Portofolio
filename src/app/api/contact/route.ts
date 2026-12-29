import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "re_dummy");

// Simple in-memory rate limiting (5 requests per 10 minutes per IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000; // 10 minutes window
  const maxRequests = 5;

  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    return false;
  }

  if (record.count >= maxRequests) {
    return true;
  }

  record.count += 1;
  return false;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  try {
    // Rate limit check
    const clientIp = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { success: false, message: "Terlalu banyak permintaan. Silakan coba lagi nanti." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, email, message, honeypot } = body;

    // Honeypot check - return silent 200 to prevent bots from adapting
    if (honeypot) {
      return NextResponse.json(
        { success: true, message: "Pesan berhasil dikirim" },
        { status: 200 }
      );
    }

    // Basic presence validation
    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, message: "Semua field harus diisi" },
        { status: 400 }
      );
    }

    // Length validation to prevent RAM exhaustion attacks
    if (typeof name !== "string" || name.trim().length > 100) {
      return NextResponse.json(
        { success: false, message: "Nama maksimal 100 karakter" },
        { status: 400 }
      );
    }

    if (typeof email !== "string" || email.trim().length > 100) {
      return NextResponse.json(
        { success: false, message: "Email maksimal 100 karakter" },
        { status: 400 }
      );
    }

    if (typeof message !== "string" || message.trim().length > 2000) {
      return NextResponse.json(
        { success: false, message: "Pesan maksimal 2000 karakter" },
        { status: 400 }
      );
    }

    // Simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: "Format email tidak valid" },
        { status: 400 }
      );
    }

    const emailTo = process.env.CONTACT_EMAIL_TO;
    if (!emailTo) {
      throw new Error("CONTACT_EMAIL_TO is not set in environment variables");
    }

    const sanitizedName = escapeHtml(name.trim());
    const sanitizedEmail = escapeHtml(email.trim());
    const sanitizedMessage = escapeHtml(message.trim());

    // Send email using Resend
    const { error } = await resend.emails.send({
      from: "Portofolio Contact <onboarding@resend.dev>",
      to: emailTo,
      replyTo: email,
      subject: `Pesan baru dari ${sanitizedName} via Portofolio`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #0f172a;">Pesan Baru dari Portofolio</h2>
          <p><strong>Nama:</strong> ${sanitizedName}</p>
          <p><strong>Email:</strong> ${sanitizedEmail}</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <h3 style="color: #334155;">Isi Pesan:</h3>
          <p style="white-space: pre-wrap; color: #475569; line-height: 1.5;">${sanitizedMessage}</p>
        </div>
      `,
    });

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Pesan berhasil dikirim" },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan internal. Gagal mengirim pesan." },
      { status: 500 }
    );
  }
}
