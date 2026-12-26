"use client";
import { useEffect, useState } from "react";
import Script from "next/script";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function PaymentForm({ creator, canReceive }) {
    const { data: session } = useSession();
    const [form, setForm] = useState({ name: "", amount: "", message: "" });
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const router = useRouter();

    // prefill the supporter's name from their login
    useEffect(() => {
        if (session?.user?.name) {
            setForm((f) => ({ ...f, name: f.name || session.user.name }));
        }
    }, [session]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!window.Razorpay) {
            setMessage("The payment window is still loading. Try again in a moment.");
            return;
        }
        setBusy(true);
        setMessage("");
        try {
            // 1. ask the server for an order
            const res = await fetch("/api/razorpay/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ creator, ...form }),
            });
            const data = await res.json();
            if (!res.ok) {
                setMessage(data.error || "Something went wrong");
                return;
            }

            // 2. open Razorpay's popup for that order
            const rzp = new window.Razorpay({
                key: data.keyId,
                amount: data.amount,
                currency: data.currency,
                name: "Fund Me",
                description: `Support @${creator}`,
                order_id: data.orderId,
                prefill: { name: form.name },
                theme: { color: "#4B3BE8" },
                handler: async (response) => {
                    setMessage("Verifying your payment…");
                    try {
                        const res = await fetch("/api/razorpay/verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(response),
                        });
                        const data = await res.json();
                        if (!res.ok) {
                            setMessage(data.error || "Could not verify the payment");
                            return;
                        }
                        setMessage("Thank you! Your tip was sent.");
                        setForm((f) => ({ ...f, amount: "", message: "" }));
                        router.refresh();
                    } catch {
                        setMessage("Your payment went through but we couldn't confirm it. Please refresh the page.");
                    }
                },
                modal: { ondismiss: () => setMessage("Payment cancelled") },
            });
            rzp.on("payment.failed", (resp) => {
                console.log("Payment failed:", resp.error);
                setMessage(resp.error.description || "Payment failed");
            });
            rzp.open();
        } catch {
            setMessage("Could not start the payment. Try again.");
        } finally {
            setBusy(false);
        }
    };

    if (!canReceive) {
        return (
            <p className="mt-2 text-gray-600">
                This creator hasn&apos;t set up payments yet.
            </p>
        );
    }

    return (
        <>
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            <form onSubmit={handleSubmit} className="mt-2">
                <div className="mb-2">
                    <label htmlFor="name" className="block text-sm font-medium">Your name</label>
                    <input type="text" id="name" name="name" value={form.name} onChange={handleChange} required maxLength={50}
                        className="bg-white mt-1 py-2 px-3 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
                </div>
                <div className="mb-2">
                    <label htmlFor="amount" className="block text-sm font-medium">Amount (₹)</label>
                    <input type="number" id="amount" name="amount" value={form.amount} onChange={handleChange} required min="1" max="50000" step="1"
                        className="bg-white mt-1 py-2 px-3 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
                </div>
                <div className="mb-2">
                    <label htmlFor="message" className="block text-sm font-medium">Message</label>
                    <textarea id="message" name="message" value={form.message} onChange={handleChange} rows="3" maxLength={200}
                        className="bg-white mt-1 px-3 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"></textarea>
                </div>
                <button type="submit" disabled={busy}
                    className="bg-black text-white text-xs py-2 px-4 rounded-2xl mt-5 cursor-pointer flex justify-center items-center mx-auto disabled:opacity-60">
                    {busy ? "Starting…" : "Pay"}
                </button>
                <p role="status" className="mt-3 text-center text-sm text-gray-700">{message}</p>
            </form>
        </>
    );
}