"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const emptyForm = {
  name: "",
  email: "",
  username: "",
  profilepic: "",
  coverpic: "",
  razorpayid: "",
  razorpaysecret: "",
};

// Defined outside Dashboard so inputs keep focus while typing
function Field({ label, hint, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="ml-2 text-sm text-gray-500">{hint}</span>}
      <input
        {...props}
        className="mt-1.5 min-h-11 w-full rounded-xl border border-[#D9CFC3] bg-white px-4 text-base outline-none read-only:bg-gray-100 read-only:text-gray-600 focus:border-[#4B3BE8] focus:ring-2 focus:ring-[#4B3BE8]/30"
      />
    </label>
  );
}

export default function Dashboard() {
  const router = useRouter();
 const { status, update } = useSession();
  const [form, setForm] = useState(emptyForm);
  const [hasSecret, setHasSecret] = useState(false);
  const [message, setMessage] = useState("");

  // send logged-out visitors to the login page
  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  // load the saved profile from the database
  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setMessage(data.error);
          return;
        }
        const { hasSecret, ...saved } = data;
        setHasSecret(hasSecret);
        setForm((f) => ({ ...f, ...saved, razorpaysecret: "" }));
      })
      .catch(() => setMessage("Could not load your profile"));
  }, [status]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setMessage("Saving…");
  try {
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) {
      setMessage(data.error || "Something went wrong");
      return;
    }

    if (form.razorpaysecret) setHasSecret(true);
    setForm((f) => ({ ...f, razorpaysecret: "" }));
    await update();
    setMessage("Changes saved");
  } catch {
    setMessage("Could not save. Check your connection and try again.");
  }
};

  if (status !== "authenticated") {
    return <p className="p-10">Loading your dashboard…</p>;
  }

  return (
    <main className="min-h-screen bg-[#FBF6EE] pb-20 text-[#1F1A17]">
      {/* cover preview, updates as you type the link */}
      {/* <div
        className="h-56 bg-linear-to-br from-[#2A22C9] via-[#4B3BE8] to-[#7B3FE4] bg-cover bg-center"
        style={form.coverpic ? { backgroundImage: `url(${form.coverpic})` } : undefined}
      /> */}

      <div className="mx-auto max-w-3xl px-5 mt-12">
        {/* profile preview */}
        <div className="-mt-12 flex items-end gap-4">
          <div
            className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-[#FBF6EE] bg-[#F3D9C4] bg-cover bg-center font-heading text-3xl font-bold"
            style={form.profilepic ? { backgroundImage: `url(${form.profilepic})` } : undefined}
          >
            {!form.profilepic && (form.name.charAt(0).toUpperCase() || "?")}
          </div>
          <div className="pb-1">
            <h1 className="font-heading text-3xl font-bold">
              {form.name || "Your name"}
            </h1>
            <p className="text-gray-600">
              {form.username ? `Your page: /${form.username}` : "Choose a username to get your page link"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-10">
          <section>
            <h2 className="font-heading text-xl font-bold">Profile</h2>
            <p className="mt-1 text-gray-600">What supporters see on your page.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Name" name="name" value={form.name} onChange={handleChange} />
              <Field label="Email" hint="from your login" name="email" type="email" value={form.email} readOnly />
              <div className="sm:col-span-2">
                <Field label="Username" hint="letters, numbers, - and _" name="username" value={form.username} onChange={handleChange} required />
              </div>
              <Field label="Profile picture" hint="image link" name="profilepic" value={form.profilepic} onChange={handleChange} />
              <Field label="Cover picture" hint="image link" name="coverpic" value={form.coverpic} onChange={handleChange} />
            </div>
          </section>

          <section className="mt-10 border-t border-[#E6DBCD] pt-10">
            <h2 className="font-heading text-xl font-bold">Payments</h2>
            <p className="mt-1 text-gray-600">Razorpay keys let tips go straight to you. Keep the secret private.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Razorpay ID" name="razorpayid" value={form.razorpayid} onChange={handleChange} autoComplete="off" />
              <Field
                label="Razorpay secret"
                name="razorpaysecret"
                type="password"
                value={form.razorpaysecret}
                onChange={handleChange}
                autoComplete="off"
                placeholder={hasSecret ? "Saved. Leave blank to keep it" : ""}
              />
            </div>
          </section>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#4B3BE8] px-8 py-3 font-semibold text-white hover:bg-[#2A22C9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B3BE8]"
            >
              Save changes
            </button>
            <p role="status" className="text-sm text-gray-600">
              {message}
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}