import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDb from "@/lib/connectDb";
import User from "@/app/models/user";
import Payment from "@/app/models/payment";

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    await req.json();
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
  }

  try {
    await connectDb();

    // 1. find the pending payment we saved when the order was created
    const payment = await Payment.findOne({ oid: razorpay_order_id });
    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }
    if (payment.done) {
      return NextResponse.json({ ok: true }); // already verified
    }

    // 2. get the creator's secret, the same one that made the order
    const creator = await User.findById(payment.to_user).lean();
    if (!creator?.razorpaysecret) {
      return NextResponse.json({ error: "Creator keys missing" }, { status: 400 });
    }

    // 3. re-create the stamp and compare it with the one Razorpay sent
    const expected = crypto
      .createHmac("sha256", creator.razorpaysecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!valid) {
      return NextResponse.json(
        { error: "Payment could not be verified" },
        { status: 400 }
      );
    }

    // 4. the stamps match, so mark it as paid
    payment.done = true;
    await payment.save();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("verify failed:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}