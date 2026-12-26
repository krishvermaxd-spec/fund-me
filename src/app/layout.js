import "./globals.css";
import { Inter, Space_Grotesk } from "next/font/google";
import Navbar from "../../component/Navbar";
import SessionWrapper from "../../component/SessionWrapper";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "700"],
  variable: "--font-grotesk",
});

export const metadata = {
  title: "Fund me",
  description: "An application to fund your favorite creators",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} antialiased`}>
      <body className="min-h-full flex flex-col">
        <SessionWrapper>
          <Navbar />
          {children}
        </SessionWrapper>
      </body>
    </html>
  );
}
