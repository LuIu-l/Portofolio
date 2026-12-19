import { NextRequest, NextResponse } from "next/server";
import { getRedisClient } from "@/lib/redis";

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

const ENTRIES_KEY = "guestbook:entries";

export async function GET() {
  const redis = getRedisClient();
  if (!redis) {
    return NextResponse.json({ configured: false, entries: [] });
  }

  try {
    const raw = await redis.lrange<GuestbookEntry>(ENTRIES_KEY, 0, 49);
    return NextResponse.json({ configured: true, entries: raw || [] });
  } catch (error) {
    console.error("Guestbook GET error:", error);
    return NextResponse.json(
      { configured: true, entries: [], error: "Gagal memuat pesan." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const redis = getRedisClient();
  if (!redis) {
    return NextResponse.json(
      { success: false, message: "Database guestbook belum dikonfigurasi." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const website = typeof body.website === "string" ? body.website.trim() : "";

    // Honeypot anti-bot: pretend success without saving
    if (website.length > 0) {
      return NextResponse.json({ success: true });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (name.length < 2 || name.length > 50) {
      return NextResponse.json(
        { success: false, message: "Nama harus terdiri dari 2 hingga 50 karakter." },
        { status: 400 }
      );
    }

    if (message.length < 3 || message.length > 300) {
      return NextResponse.json(
        { success: false, message: "Pesan harus terdiri dari 3 hingga 300 karakter." },
        { status: 400 }
      );
    }

    // Rate limit: max 3 messages per 10 minutes per IP
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "unknown";
    const rlKey = `guestbook:rl:${ip}`;

    const count = await redis.incr(rlKey);
    if (count === 1) {
      await redis.expire(rlKey, 600);
    }
    if (count > 3) {
      return NextResponse.json(
        {
          success: false,
          message: "Terlalu banyak pesan dalam waktu singkat. Silakan coba lagi dalam beberapa menit.",
        },
        { status: 429 }
      );
    }

    const entry: GuestbookEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      message,
      createdAt: new Date().toISOString(),
    };

    await redis.lpush(ENTRIES_KEY, entry);
    await redis.ltrim(ENTRIES_KEY, 0, 199);

    return NextResponse.json({ success: true, entry }, { status: 201 });
  } catch (error) {
    console.error("Guestbook POST error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat menyimpan pesan." },
      { status: 500 }
    );
  }
}
