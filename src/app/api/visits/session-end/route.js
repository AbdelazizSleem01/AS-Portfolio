import connectDB from "../../../../../lib/mongodb";
import Visit from "../../../../../models/Visits";
import rateLimit from "../../../../../lib/rateLimit";
import { getClientIp } from "../../../../../lib/security";

const limiter = rateLimit({ interval: 60 * 1000, uniqueTokenPerInterval: 500 });

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    if (await limiter.check(ip, 40)) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body.sessionId !== "string" || !body.sessionId.trim()) {
      return new Response(JSON.stringify({ error: "Invalid sessionId" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const sessionId = body.sessionId.trim().slice(0, 128);
    const now = new Date();

    await connectDB();

    let updateOps;
    if (typeof body.activeDelta === "number" && Number.isFinite(body.activeDelta)) {
      // Cap each delta to at most 5 minutes to prevent idle/tampered spikes
      const safeDelta = Math.max(0, Math.min(300, Math.round(body.activeDelta)));
      if (safeDelta === 0) {
        return new Response(JSON.stringify({ success: true }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      updateOps = {
        $inc: { totalDuration: safeDelta },
        $set: { sessionEnd: now, lastActivity: now },
      };
    } else if (typeof body.duration === "number" && Number.isFinite(body.duration)) {
      // Legacy fallback: cap total duration at 2 hours
      const safeDuration = Math.max(0, Math.min(7200, Math.round(body.duration)));
      updateOps = {
        $set: { totalDuration: safeDuration, sessionEnd: now, lastActivity: now },
      };
    } else {
      return new Response(JSON.stringify({ error: "Missing duration" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const visit = await Visit.findOneAndUpdate(
      { sessionId },
      updateOps,
      { new: true }
    );

    if (!visit) {
      return new Response(JSON.stringify({ error: "Visit not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error updating session:", error);
    return new Response(JSON.stringify({ error: "Failed to update session" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
