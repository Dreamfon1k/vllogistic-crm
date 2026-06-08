"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CounterpartiesPage() {
  const router = useRouter();

  const [clients, setClients] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
  });

  async function load() {
    const res = await fetch("/api/counterparties");
    const data = await res.json();
    setClients(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function createClient() {
    const res = await fetch("/api/counterparties", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...form,
        type: "customer",
      }),
    });

    if (res.ok) {
      setShowCreate(false);

      setForm({
        name: "",
        phone: "",
        email: "",
      });

      load();
    }
  }

  async function removeClient(id: string) {
  if (!confirm("Удалить клиента?")) {
    return;
  }

  const res = await fetch(
    `/api/counterparties/${id}`,
    {
      method: "DELETE",
    }
  );

  const data = await res.json();

  if (!res.ok) {
    alert(data.error);
    return;
  }

  load();
}

  const filtered = clients.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">

      <div className="flex justify-between items-center">

        <div>
          <h1 className="text-3xl font-bold">
            Клиенты
          </h1>

          <p className="text-slate-500">
            Всего клиентов: {clients.length}
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl"
        >
          + Добавить клиента
        </button>

      </div>

      <input
        placeholder="Поиск клиента..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded-xl p-3"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

  {filtered.map((client: any) => (
    <div
      key={client.id}
      onClick={() =>
        router.push(`/counterparties/${client.id}`)
      }
      className="bg-white border rounded-2xl p-5 cursor-pointer hover:shadow-xl transition"
    >
      <div className="flex justify-between items-start">

  <div>

    <div className="text-xl font-bold">
      {client.name}
    </div>

    <div className="mt-2 text-sm text-slate-600">
      📞 {client.phone || "Не указан"}
    </div>

    <div className="text-sm text-slate-600">
      ✉️ {client.email || "Не указан"}
    </div>

  </div>

  <button
    onClick={(e) => {
      e.stopPropagation();
      removeClient(client.id);
    }}
    className="text-red-600 hover:text-red-800"
  >
    🗑
  </button>

</div>

      <div className="mt-5 grid grid-cols-2 gap-3">

        <div className="bg-slate-50 rounded-xl p-3">
          <div className="text-xs text-slate-500">
            Заявок
          </div>

          <div className="text-xl font-bold">
            {client.shipmentsCount || 0}
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-3">
          <div className="text-xs text-slate-500">
            Оборот
          </div>

          <div className="text-xl font-bold text-green-700">
            {(client.totalSum || 0).toLocaleString("ru-RU")} ₽
          </div>
        </div>

      </div>

      {client.lastShipment && (
        <div className="mt-4 text-sm text-slate-500">
          Последняя заявка:{" "}
          {new Date(
            client.lastShipment.createdAt
          ).toLocaleDateString("ru-RU")}
        </div>
      )}

    </div>
  ))}

</div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white w-[500px] rounded-2xl p-6">

            <h2 className="text-2xl font-bold mb-5">
              Новый клиент
            </h2>

            <div className="space-y-3">

              <input
                placeholder="Название компании"
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
                className="w-full border rounded-lg p-3"
              />

              <input
                placeholder="Телефон"
                value={form.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    phone: e.target.value,
                  })
                }
                className="w-full border rounded-lg p-3"
              />

              <input
                placeholder="Email"
                value={form.email}
                onChange={(e) =>
                  setForm({
                    ...form,
                    email: e.target.value,
                  })
                }
                className="w-full border rounded-lg p-3"
              />

            </div>

            <div className="flex justify-end gap-2 mt-5">

              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Отмена
              </button>

              <button
                onClick={createClient}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Создать
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}