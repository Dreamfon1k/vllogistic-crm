"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";

export default function CounterpartyPage() {
const router = useRouter();

  const params = useParams();
  const id = params.id as string;

  const [client, setClient] = useState<any>(null);

  async function removeShipment(id: string) {
  if (!confirm("Удалить заявку?")) return;

  const res = await fetch(`/api/shipments?id=${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    alert("Ошибка удаления");
    return;
  }

  // обновляем клиента после удаления
  const updated = await fetch(`/api/counterparties/${id}`).then(r => r.json());
  setClient(updated);
}

  useEffect(() => {
    if (!id) return;

    fetch(`/api/counterparties/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setClient(data);
      })
      .catch(console.error);
  }, [id]);

  if (!client) {
    return (
      <div className="p-6">
        Загрузка...
      </div>
    );
    console.log(client);
  }

  return (
    
    <div className="space-y-6 p-6">
      <div className="bg-white border rounded-xl p-6">
        <h1 className="text-3xl font-bold">
          {client.name}
        </h1>

        <div className="mt-3 text-gray-600">
          Телефон: {client.phone || "Не указан"}
        </div>

        <div className="text-gray-600">
          Email: {client.email || "Не указан"}
        </div>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">

        <div className="p-4 border-b font-semibold">
          Заявки клиента
        </div>

        <table className="w-full">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">№</th>
              <th className="p-3 text-left">Маршрут</th>
              <th className="p-3 text-left">Загрузка</th>
              <th className="p-3 text-left">Паллет</th>
              <th className="p-3 text-left">Сумма</th>
              <th className="p-3 text-left">Статус</th>
              <th className="p-3 text-left">Действия</th>
            </tr>
          </thead>

          <tbody>
            {client.shipments?.map((s: any) => (
              <tr
                    key={s.id}
                    onClick={() => router.push(`/shipments/${s.id}`)}
                    className="border-t hover:bg-gray-50 cursor-pointer"
                  >
                <td className="p-3">
                  {s.number}
                </td>
                  
                 <td className="p-4">

            <div className="font-medium">
              {s.origin}
            </div>

            <div className="text-slate-400">
              ↓
            </div>

            <div className="font-medium">
                {s.warehouse?.city || "Не указан"}
            </div>

          </td>

                <td className="p-3">
                  {new Date(
                    s.loadingDate
                  ).toLocaleDateString("ru-RU")}
                </td>

                <td className="p-3">
                  {s.pallets}
                </td>

                <td className="p-3">
                  {s.sum.toLocaleString("ru-RU")} ₽
                </td>

                <td className="p-3">
                  {s.status}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => removeShipment(s.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>

        </table>

      </div>

    </div>
  );
}