import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDb from "@/lib/connectDb";
import User from "@/app/models/user";

export async function GET() {
  // 1. who is asking?
  const session = await getServerSession(authOptions);
  if (!session?.user?.username) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  // 2. find their record in MongoDB
  await connectDb();
  const u = await User.findOne({ username: session.user.username }).lean();
  if (!u) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // 3. send back only what the dashboard needs
  return NextResponse.json({
    name: u.name || "",
    email: u.email,
    username: u.username,
    profilepic: u.profilepic || "",
    coverpic: u.coverpic || "",
    razorpayid: u.razorpayid || "",
    hasSecret: Boolean(u.razorpaysecret),
  });
}
export async function POST(req) {
  // 1. who is asking?
  const session = await getServerSession(authOptions);
  if (!session?.user?.username) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  // 2. read what the dashboard sent
  const body = await req.json();

  // 3. check the username is allowed
  const username = String(body.username || "").trim();
  if (!/^[a-zA-Z0-9_-]{3,30}$/.test(username)) {
    return NextResponse.json(
      { error: "Username must be 3 to 30 letters, numbers, - or _" },
      { status: 400 }
    );
  }

  // 4. find the logged-in user's record
  await connectDb();
  const me = await User.findOne({ username: session.user.username });
  if (!me) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // 5. make sure nobody else already has this username
  const taken = await User.findOne({ username, _id: { $ne: me._id } });
  if (taken) {
    return NextResponse.json({ error: "That username is taken" }, { status: 409 });
  }

  // 6. update and save
  me.name = String(body.name || "").trim();
  me.username = username;
  me.profilepic = String(body.profilepic || "").trim();
  me.coverpic = String(body.coverpic || "").trim();
  me.razorpayid = String(body.razorpayid || "").trim();
  if (body.razorpaysecret) me.razorpaysecret = String(body.razorpaysecret).trim();
  me.updatedAt = new Date();
  await me.save();

  return NextResponse.json({ ok: true, username });
}