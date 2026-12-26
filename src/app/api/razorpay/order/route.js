import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDb from "@/lib/connectDb";
import User from "@/app/models/user";
import Payment from "@/app/models/payment";

export async function POST(req) {
  // 1. only logged-in users can start a payment
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  // 2. read and check what the form sent
  const body = await req.json();
  const amount = Number(body.amount);
  const name = String(body.name || "").trim();
  const message = String(body.message || "").trim().slice(0, 200);

  if (!Number.isInteger(amount) || amount < 1 || amount > 50000) {
    return NextResponse.json(
      { error: "Amount must be a whole number from 1 to 50000 rupees" },
      { status: 400 }
    );
  }
  if (!name || name.length > 50) {
    return NextResponse.json(
      { error: "Please enter your name (up to 50 characters)" },
      { status: 400 }
    );
  }

  // 3. find the creator and check they can receive money
  await connectDb();
  const creator = await User.findOne({ username: String(body.creator || "") }).lean();
  if (!creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }
  if (!creator.razorpayid || !creator.razorpaysecret) {
    return NextResponse.json(
      { error: "This creator hasn't set up payments yet" },
      { status: 400 }
    );
  }

  try {
    // 4. ask Razorpay for an order, using the creator's own keys
    const razorpay = new Razorpay({
      key_id: creator.razorpayid,
      key_secret: creator.razorpaysecret,
    });
    const order = await razorpay.orders.create({
      amount: amount * 100, // Razorpay counts in paise
      currency: "INR",
    });

    // 5. remember it as pending until the payment is verified
    await Payment.create({
      oid: order.id,
      amount,
      to_user: creator._id.toString(),
      name,
      message,
    });

    // 6. send back only what the popup needs
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: creator.razorpayid,
    });
  } catch (err) {
    console.error("create order failed:", err);
    return NextResponse.json(
      { error: "Could not start the payment. The creator's Razorpay keys may be wrong." },
      { status: 502 }
    );
  }
}