import connectDB from "../../../../lib/mongodb";
import Contact from "../../../../models/Contact";
import rateLimit from "../../../../lib/rateLimit";
import {
  requireAdmin,
  getClientIp,
  parsePagination,
} from "../../../../lib/security";
import { PRIVATE_NO_STORE_HEADERS } from "../../../../lib/cache";

const contactLimiter = rateLimit({ interval: 60 * 1000, uniqueTokenPerInterval: 500 });

// GET: Retrieve contact messages (Admin only)
export async function GET(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  await connectDB();
  try {
    const { searchParams } = new URL(request.url);
    const { limit, skip } = parsePagination(searchParams, {
      defaultLimit: 50,
      maxLimit: 100,
    });

    const contacts = await Contact.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    return new Response(JSON.stringify(contacts), {
      status: 200,
      headers: { "Content-Type": "application/json", ...PRIVATE_NO_STORE_HEADERS },
    });
  } catch (error) {
    return new Response(JSON.stringify({ message: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...PRIVATE_NO_STORE_HEADERS },
    });
  }
}

// POST: Create a new contact message (Public, rate-limited)
export async function POST(request) {
  const ip = getClientIp(request);
  if (await contactLimiter.check(ip, 5)) {
    return new Response(
      JSON.stringify({ message: "Too many messages. Please try again later." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  await connectDB();
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ message: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { name, email, subject, message } = body || {};

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof subject !== "string" || !subject.trim() ||
    typeof message !== "string" || !message.trim()
  ) {
    return new Response(
      JSON.stringify({ message: "Valid name, email, subject, and message are required" }),
      { status: 422, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const newContact = new Contact({
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 200),
      subject: subject.trim().slice(0, 200),
      message: message.trim().slice(0, 4000),
    });
    await newContact.save();

    return new Response(
      JSON.stringify({
        message: "Contact message saved successfully!",
        contactId: newContact._id,
      }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(JSON.stringify({ message: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
