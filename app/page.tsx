import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-black dark:to-zinc-900 flex items-center justify-center px-6">
      <div className="w-full max-w-5xl bg-white dark:bg-zinc-900 rounded-2xl shadow-xl grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        
        {/* LEFT SECTION */}
        <div className="p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-zinc-900 dark:text-white leading-tight">
              Pncil AI Dashboard
            </h1>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">
              Secure client management system.  
              Login with mobile number and access your purchased products & PDFs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <Link
              href="/auth/phone"
              className="rounded-lg bg-black text-white px-6 py-3 text-center font-medium hover:bg-zinc-800 transition"
            >
              Client Login
            </Link>

            <Link
              href="/dashboard"
              className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-6 py-3 text-center font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              Admin Dashboard
            </Link>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="hidden md:flex items-center justify-center bg-zinc-50 dark:bg-black p-10">
          <div className="text-center">
            <Image
              src="/next.svg"
              alt="Pncil AI"
              width={120}
              height={40}
              className="mx-auto dark:invert"
            />
            <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
              Powered by Next.js, Firebase & Tailwind CSS
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
