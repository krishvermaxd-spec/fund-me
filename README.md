# Fund Me

A donation platform where creators set up a page and supporters send them tips with a message. Creators connect their own Razorpay account, so tips go straight to them.

Built with Next.js, as a full-stack project: login, a profile dashboard, public creator pages, and a payment flow with server-side verification.

> **Status:** runs locally with Razorpay **test mode**. Not deployed yet.

## Screenshots

![homepage](./public/screenshots/homepage.png)
![creator-page](./public/screenshots/creator-page.png)

## Features

- **GitHub login** with NextAuth. New users are saved to MongoDB on their first login.
- **Dashboard** where a creator edits their name, username, profile and cover pictures, and Razorpay keys. The Razorpay secret is never sent back to the browser.
- **Creator pages** at `/{username}`, readable only by logged-in visitors, with a live Supporters list.
- **Payments with Razorpay.** The server creates an order with the creator's own keys, the checkout popup opens in the browser, and the payment is only marked as paid after the server verifies Razorpay's signature.
- **Protected API routes.** Every route checks the logged-in user on the server, so people can only edit their own profile.

## Tech stack

- Next.js (App Router) and React
- Tailwind CSS
- NextAuth.js (GitHub provider)
- MongoDB with Mongoose
- Razorpay Node SDK and Razorpay Checkout

## How a payment works

1. The supporter opens a creator's page and fills in an amount and a message.
2. The browser asks `/api/razorpay/order` to create an order. The server uses the creator's keys and saves a pending payment.
3. Razorpay's checkout popup opens and the supporter pays.
4. The browser sends the payment details to `/api/razorpay/verify`. The server recomputes the signature with the creator's secret and marks the payment as done only if it matches.
5. The Supporters list shows only verified payments, newest first.

## Getting started

You need Node.js 20 or newer and a MongoDB database (local or MongoDB Atlas).

```bash
git clone https://github.com/krishvermaxd-spec/fund-me.git
cd fund-me
npm install
```

Create a file named `.env.local` in the project root:

```
GITHUB_ID=your_github_oauth_client_id
GITHUB_SECRET=your_github_oauth_client_secret
NEXTAUTH_SECRET=any_long_random_string
NEXTAUTH_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/fundme
```

- Create the GitHub OAuth app in GitHub's **Settings → Developer settings → OAuth Apps**. Set the callback URL to `http://localhost:3000/api/auth/callback/github`.
- `MONGODB_URI` is optional. Without it the app uses the local database shown above.
- Razorpay keys are not environment variables. Each creator saves their own on the dashboard. Use **test mode** keys (they start with `rzp_test_`).

Then start the app:

```bash
npm run dev
```

Open `http://localhost:3000`, log in, open the dashboard, and save a username and your Razorpay test keys. Your creator page is then at `/{username}`.

To test a payment, use Razorpay's test card `5267 3181 8797 5449` with any future expiry date and any CVV, then choose **Success** on the test bank page.

## Project structure

```
src/
├── app/
│   ├── [username]/page.js        public creator page
│   ├── dashboard/page.js         profile and payment settings
│   ├── login/page.js             login page
│   ├── api/auth/[...nextauth]/   NextAuth route
│   ├── api/profile/              load and save the profile
│   ├── api/razorpay/order/       create a payment order
│   ├── api/razorpay/verify/      verify a payment signature
│   └── models/                   Mongoose models (user, payment)
├── components/                   Navbar, PaymentForm, and others
└── lib/                          auth options and the database connection
```

## Roadmap

- Return visitors to the page they came from after login
- Show received tips and totals on the dashboard
- Encrypt stored Razorpay secrets
- Razorpay webhook as a backup for payment confirmation
- Deploy with MongoDB Atlas

## Notes

Never commit `.env.local`. Never use live Razorpay keys on a local or untested setup.