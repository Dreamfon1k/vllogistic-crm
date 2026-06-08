"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [organizationName, setOrganizationName] =
    useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  async function register() {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        organizationName,
        email,
        phone,
        password,
      }),
    });

    if (res.ok) {
      router.push("/login");
    } else {
      alert("Ошибка регистрации");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white p-8 rounded-2xl w-[400px] shadow">

        <h1 className="text-3xl font-bold mb-6">
          Регистрация клиента
        </h1>

        <input
          placeholder="Название организации"
          className="border p-3 rounded w-full mb-3"
          value={organizationName}
          onChange={(e) =>
            setOrganizationName(e.target.value)
          }
        />

        <input
          placeholder="Email"
          className="border p-3 rounded w-full mb-3"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
        />

        <input
          placeholder="Телефон"
          className="border p-3 rounded w-full mb-3"
          value={phone}
          onChange={(e) =>
            setPhone(e.target.value)
          }
        />

        <input
          type="password"
          placeholder="Пароль"
          className="border p-3 rounded w-full mb-4"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <button
          onClick={register}
          className="w-full bg-green-600 text-white py-3 rounded"
        >
          Зарегистрироваться
        </button>

      </div>
    </div>
  );
}