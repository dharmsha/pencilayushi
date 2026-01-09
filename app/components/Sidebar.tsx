"use client";

import Link from "next/link";

export default function Sidebar() {
  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-5">
      <h1 className="text-2xl font-bold mb-8">Pncil AI</h1>

      <nav className="space-y-3">
        <Link href="/dashboard" className="block px-4 py-2 rounded hover:bg-gray-700">
          Dashboard
        </Link>

        <Link href="/dashboard/customers" className="block px-4 py-2 rounded hover:bg-gray-700">
          Customers
        </Link>

        <Link href="/dashboard/products" className="block px-4 py-2 rounded hover:bg-gray-700">
          Products
        </Link>

        <Link href="/logout" className="block px-4 py-2 rounded hover:bg-red-600">
          Logout
        </Link>
      </nav>
    </aside>
  );
}
