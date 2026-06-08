"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function login() {
    await signIn("credentials", {
      email,
      password,
      callbackUrl: "/shipments",
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">

      <div className="bg-white p-8 rounded-2xl w-[400px] shadow">

        <h1 className="text-3xl font-bold mb-6">
          VL Logistic CRM
        </h1>

        <input
          placeholder="Email"
          className="border p-3 rounded w-full mb-3"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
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
          onClick={login}
          className="w-full bg-blue-600 text-white py-3 rounded"
        >
          Войти
        </button>
            <div className="mt-4 text-center">
              <a
                href="/register"
                className="text-blue-600 hover:underline"
              >
                Нет аккаунта? Зарегистрироваться
              </a>
            </div>
      </div>

    </div>
  );
}