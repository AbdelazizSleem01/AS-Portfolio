import { NextResponse } from "next/server";
import connectDB from "../../../../lib/mongodb";
import Subscription from "../../../../models/Subscription";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token || typeof token !== "string" || token.length < 16) {
      return NextResponse.redirect(
        `https://as-portfolio-ten.vercel.app/verify/error?code=invalid_token`
      );
    }

    await connectDB();
    const subscriber = await Subscription.findOne({ verificationToken: token });

    if (!subscriber) {
      return NextResponse.redirect(
        `https://as-portfolio-ten.vercel.app/verify/error?code=invalid_token`
      );
    }

    if (
      subscriber.verificationTokenExpires &&
      subscriber.verificationTokenExpires.getTime() < Date.now()
    ) {
      return NextResponse.redirect(
        `https://as-portfolio-ten.vercel.app/verify/error?code=expired_token`
      );
    }

    // Mark as verified and clear token
    subscriber.verified = true;
    subscriber.verificationToken = undefined;
    subscriber.verificationTokenExpires = undefined;
    await subscriber.save();

    return NextResponse.redirect(
      `https://as-portfolio-ten.vercel.app/verify/success`
    );
  } catch (error) {
    return NextResponse.redirect(
      `https://as-portfolio-ten.vercel.app/verify/error?code=server_error`
    );
  }
}
