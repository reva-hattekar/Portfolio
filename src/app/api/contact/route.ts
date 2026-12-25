import { NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  email?: string;
  topic?: string;
  message?: string;
  website?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;

    // Silent accept if honeypot field is filled by automated spam
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({
        ok: true,
        message: "Thank you for your message.",
      });
    }

    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim();
    const message = (body.message ?? "").trim();
    const errors: Record<string, string> = {};

    if (name.length < 2 || name.length > 100) {
      errors.name = "Name must be between 2 and 100 characters.";
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 160) {
      errors.email = "Please provide a valid email address.";
    }
    if (message.length < 12 || message.length > 3000) {
      errors.message = "Message must be between 12 and 3,000 characters.";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please review the highlighted fields and try again.",
          errors,
        },
        { status: 400 }
      );
    }

    // NOTE: Email delivery provider (e.g., Resend, Postmark, or SMTP) is not wired by default
    // so no external credentials are assumed. Connect your provider here when deploying.
    return NextResponse.json(
      {
        ok: true,
        deliveredToProvider: false,
        message:
          "Thanks, your note passed validation! (Demo mode: connect an email provider in src/app/api/contact/route.ts to forward submissions to your inbox.)",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Invalid request payload. Please try again.",
      },
      { status: 400 }
    );
  }
}
