import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { NAMA_TOKO } from "@/lib/toko";

export const metadata = {
  title: {
    template: `%s | ${NAMA_TOKO}`,
    default: `Inventaris ${NAMA_TOKO}`,
  },
  description: "Aplikasi inventaris dan kasir toko",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <Navbar namaToko={NAMA_TOKO} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
        <Footer namaToko={NAMA_TOKO} />
      </body>
    </html>
  );
}