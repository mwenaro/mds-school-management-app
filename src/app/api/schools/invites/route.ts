import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "../../../../lib/auth";
import Invite from "../../../../models/Invite";
import crypto from "crypto";
import { addDays } from "date-fns";
import Audit from "../../../../models/Audit";

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || "";
const SENDGRID_FROM = process.env.SENDGRID_FROM || "no-reply@example.com";

export async function POST(req: NextRequest) {
  try {
    const authResult: any = await requireAuth(req, { requireSchool: true });
    if (!authResult || !authResult.user) return authResult;

    const { user, schoolId } = authResult;

    // Only admins can create invites for their school
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (!body || !(body.email || body.role)) {
      return NextResponse.json({ error: "Missing required fields (email or role)" }, { status: 400 });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = addDays(new Date(), body.ttlDays || 7);

    const invite = await Invite.create({
      token,
      email: body.email,
      role: body.role || "staff",
      schoolId,
      inviterClerkId: user.clerkId,
      expiresAt,
      meta: body.meta || {},
    });

    // In production you'd send an email with the invite link. For now return the token/link.
    const link = `/accept-invite?token=${token}`;

    // Audit
    try {
      await Audit.create({ action: "invite.create", collection: "Invite", recordId: String(invite._id), userId: user.clerkId, schoolId, meta: { email: body.email } });
    } catch (e) {
      // ignore audit failures
      // eslint-disable-next-line no-console
      console.error("Audit write failed", e);
    }

    // Send email via SendGrid if configured
    if (SENDGRID_API_KEY && body.email) {
      try {
        await fetch("https://api.sendgrid.com/v3/mail/send", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${SENDGRID_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: body.email }] }],
            from: { email: SENDGRID_FROM },
            subject: `You're invited to join ${user.schoolId}`,
            content: [{ type: "text/plain", value: `Accept invite: ${link}` }],
          }),
        });
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error("SendGrid send failed", e);
      }
    }

    return NextResponse.json({ invite: { id: invite._id, token, link, expiresAt } }, { status: 201 });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
