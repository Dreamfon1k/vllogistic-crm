"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function Sidebar() {
  const { data: session } = useSession();

  const isAdmin =
    session?.user?.role === "ADMIN";

  const adminMenu = [
    {
      name: "Dashboard",
      href: "/dashboard",
    },
    {
      name: "Клиенты",
      href: "/counterparties",
    },
    {
      name: "Склады",
      href: "/warehouses",
    },
    {
      name: "Заявки",
      href: "/shipments",
    },
    {
      name: "Автопарк",
      href: "/vehicles",
    },
  ];

  const clientMenu = [
    {
      name: "Мои заявки",
      href: "/shipments",
    },
  ];

  const menu = isAdmin
    ? adminMenu
    : clientMenu;

  return (
    <aside className="w-64 min-h-screen border-r bg-white p-4">

      <h1 className="text-xl font-bold mb-2">
        VL Logistic CRM
      </h1>

      <div className="text-sm text-slate-500 mb-6">
        {isAdmin ? "Администратор" : "Клиент"}
      </div>

      <nav className="flex flex-col gap-2">

        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            {item.name}
          </Link>
        ))}

      </nav>

      <button
        onClick={() => signOut()}
        className="mt-10 w-full rounded-lg bg-red-500 text-white py-2"
      >
        Выйти
      </button>

    </aside>
  );
}