import { NextRequest, NextResponse } from "next/server";
import { getRedisClient } from "@/lib/redis";

export interface GuestbookReply {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  isAuthor?: boolean;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  isAuthor?: boolean;
  replies?: GuestbookReply[];
}

const ENTRIES_KEY = "guestbook:entries";

export async function GET() {
  const redis = getRedisClient();
  if (!redis) {
    return NextResponse.json({ configured: false, entries: [] });
  }

  try {
    const rawEntries = (await redis.lrange<GuestbookEntry>(ENTRIES_KEY, 0, 49)) || [];

    if (rawEntries.length === 0) {
      return NextResponse.json({ configured: true, entries: [] });
    }

    const pipeline = redis.pipeline();
    for (const entry of rawEntries) {
      pipeline.lrange<GuestbookReply>(`guestbook:replies:${entry.id}`, 0, 49);
    }
    const repliesResults = await pipeline.exec<GuestbookReply[][]>();

    const entries: GuestbookEntry[] = rawEntries.map((entry, idx) => ({
      ...entry,
      replies: Array.isArray(repliesResults?.[idx]) ? repliesResults[idx] : [],
    }));

    return NextResponse.json({ configured: true, entries });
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
    const parentId = typeof body.parentId === "string" ? body.parentId.trim() : "";
    const adminKey = typeof body.adminKey === "string" ? body.adminKey.trim() : "";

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

    // Verify "Raja Jawa" owner badge
    let isAuthor = false;
    if (adminKey.length > 0) {
      const serverAdminKey = process.env.GUESTBOOK_ADMIN_KEY;
      if (!serverAdminKey || adminKey !== serverAdminKey) {
        return NextResponse.json(
          { success: false, message: "Kunci Mode Pemilik tidak valid." },
          { status: 401 }
        );
      }
      isAuthor = true;
    }

    // Rate limit for regular visitors (bypassed for verified owner)
    if (!isAuthor) {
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
    }

    const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const createdAt = new Date().toISOString();

    // 1-Level Reply Mode
    if (parentId.length > 0) {
      const existingEntries = (await redis.lrange<GuestbookEntry>(ENTRIES_KEY, 0, 199)) || [];
      const parentExists = existingEntries.some((item) => item.id === parentId);

      if (!parentExists) {
        return NextResponse.json(
          { success: false, message: "Pesan induk tidak ditemukan." },
          { status: 404 }
        );
      }

      const reply: GuestbookReply = {
        id: newId,
        name,
        message,
        createdAt,
        ...(isAuthor ? { isAuthor: true } : {}),
      };

      const replyKey = `guestbook:replies:${parentId}`;
      await redis.rpush(replyKey, reply);
      await redis.ltrim(replyKey, -50, -1);

      return NextResponse.json({ success: true, reply, parentId }, { status: 201 });
    }

    // Main Entry Mode
    const entry: GuestbookEntry = {
      id: newId,
      name,
      message,
      createdAt,
      ...(isAuthor ? { isAuthor: true } : {}),
    };

    await redis.lpush(ENTRIES_KEY, entry);
    await redis.ltrim(ENTRIES_KEY, 0, 199);

    return NextResponse.json(
      { success: true, entry: { ...entry, replies: [] } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Guestbook POST error:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat menyimpan pesan." },
      { status: 500 }
    );
  }
}

function parseItemId(item: unknown): string | null {
  if (typeof item === "string") {
    try {
      const parsed = JSON.parse(item);
      return typeof parsed?.id === "string" ? parsed.id : null;
    } catch {
      return null;
    }
  }
  if (item && typeof item === "object" && "id" in item) {
    const idVal = (item as { id?: unknown }).id;
    return typeof idVal === "string" ? idVal : null;
  }
  return null;
}

export async function DELETE(req: NextRequest) {
  const redis = getRedisClient();
  if (!redis) {
    return NextResponse.json(
      { ok: false, message: "Database guestbook belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const adminKey = req.headers.get("x-admin-key")?.trim() || "";
  const serverAdminKey = process.env.GUESTBOOK_ADMIN_KEY;
  if (!serverAdminKey || adminKey !== serverAdminKey) {
    return NextResponse.json(
      { ok: false, message: "Kunci Mode Pemilik tidak valid." },
      { status: 401 }
    );
  }

  try {
    let id = req.nextUrl.searchParams.get("id")?.trim() || "";
    let parentId = req.nextUrl.searchParams.get("parentId")?.trim() || "";

    if (!id) {
      try {
        const body = await req.json();
        id = typeof body?.id === "string" ? body.id.trim() : "";
        parentId = typeof body?.parentId === "string" ? body.parentId.trim() : parentId;
      } catch {
        // No JSON body provided
      }
    }

    if (!id) {
      return NextResponse.json(
        { ok: false, message: "ID pesan wajib disertakan." },
        { status: 400 }
      );
    }

    // Delete specific 1-level reply
    if (parentId) {
      const replyKey = `guestbook:replies:${parentId}`;
      const existingReplies = (await redis.lrange<unknown>(replyKey, 0, -1)) || [];
      const filteredReplies = existingReplies.filter((item) => parseItemId(item) !== id);

      if (filteredReplies.length === existingReplies.length) {
        return NextResponse.json(
          { ok: false, message: "Balasan tidak ditemukan." },
          { status: 404 }
        );
      }

      const pipeline = redis.pipeline();
      pipeline.del(replyKey);
      if (filteredReplies.length > 0) {
        pipeline.rpush(replyKey, ...filteredReplies);
      }
      await pipeline.exec();

      return NextResponse.json({ ok: true });
    }

    // Delete main entry + its replies
    const existingEntries = (await redis.lrange<unknown>(ENTRIES_KEY, 0, -1)) || [];
    const filteredEntries = existingEntries.filter((item) => parseItemId(item) !== id);

    if (filteredEntries.length === existingEntries.length) {
      return NextResponse.json(
        { ok: false, message: "Pesan tidak ditemukan." },
        { status: 404 }
      );
    }

    const pipeline = redis.pipeline();
    pipeline.del(ENTRIES_KEY);
    if (filteredEntries.length > 0) {
      pipeline.rpush(ENTRIES_KEY, ...filteredEntries);
    }
    pipeline.del(`guestbook:replies:${id}`);
    await pipeline.exec();

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Guestbook DELETE error:", error);
    return NextResponse.json(
      { ok: false, message: "Terjadi kesalahan saat menghapus pesan." },
      { status: 500 }
    );
  }
}
