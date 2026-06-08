"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { useEffect, useMemo, useState } from "react";

import DashboardMap from "@/components/dashboard/dashboard-map";



export default function DashboardPage() {
  const [shipments, setShipments] = useState<any[]>([]);

  async function load() {
    const res = await fetch("/api/shipments");
    const data = await res.json();

    setShipments(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    load();
  }, []);

  const total = shipments.length;

  const active = shipments.filter(
    (s) => s.status !== "DONE"
  ).length;

  const done = shipments.filter(
    (s) => s.status === "DONE"
  ).length;

  const revenue = shipments.reduce(
    (a, s) => a + Number(s.sum || 0),
    0
  );

  const graphData = useMemo(() => {
    const days: any = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date();

      d.setDate(d.getDate() - i);

      const key = d.toISOString().slice(5, 10);

      days[key] = {
        date: key,
        shipments: 0,
        revenue: 0,
      };
    }

    shipments.forEach((s) => {
      const key = new Date(s.createdAt)
        .toISOString()
        .slice(5, 10);

      if (days[key]) {
        days[key].shipments += 1;
        days[key].revenue += Number(s.sum || 0);
      }
    });

    return Object.values(days);
  }, [shipments]);

  const moscowShipments = shipments.filter(
    (s) =>
      s.status !== "DONE" &&
      s.warehouse?.type === "MOSCOW"
  );

  async function complete(id: string) {
    await fetch("/api/shipments", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id,
        status: "DONE",
      }),
    });

    load();
  }

  return (
    <div className="space-y-6">

      {/* KPI */}

      <div className="grid grid-cols-4 gap-4">

        <div className="bg-white border rounded-xl p-5">
          <div className="text-slate-500">
            Всего заявок
          </div>

          <div className="text-3xl font-bold mt-2">
            {total}
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="text-slate-500">
            Активные
          </div>

          <div className="text-3xl font-bold text-blue-600 mt-2">
            {active}
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="text-slate-500">
            Завершенные
          </div>

          <div className="text-3xl font-bold text-green-600 mt-2">
            {done}
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="text-slate-500">
            Оборот
          </div>

          <div className="text-3xl font-bold mt-2">
            {revenue.toLocaleString("ru-RU")} ₽
          </div>
        </div>

      </div>

      {/* ГРАФИК */}

      <div className="bg-white border rounded-xl p-6">

        <h2 className="font-bold text-lg mb-4">
          Заявки за последние 7 дней
        </h2>

        <div className="h-[350px]">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart data={graphData}>

              <XAxis dataKey="date" />

              <YAxis />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="shipments"
                stroke="#2563eb"
                fill="#93c5fd"
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* МОСКОВСКИЕ ЗАЯВКИ */}

      <div className="bg-white border rounded-xl p-6">

        <h2 className="font-bold text-lg mb-4">
          Московские активные заявки
        </h2>

        <div className="space-y-3">

          {moscowShipments.map((s) => (

            <div
              key={s.id}
              className="border rounded-xl p-4 flex justify-between items-center"
            >

              <div>

                <div className="font-semibold">
                  {s.customer?.name}
                </div>

                <div className="text-sm text-slate-500">
                  {s.origin} → {s.warehouse?.city}
                </div>

                <div className="text-sm mt-1">
                  Паллеты: {s.pallets} |
                  Короба: {s.boxes}
                </div>

              </div>

              <div className="flex items-center gap-3">

                <span
                  className={`px-3 py-1 rounded-full text-white text-sm ${
                    s.status === "DONE"
                      ? "bg-green-600"
                      : "bg-blue-600"
                  }`}
                >
                  {s.status === "DONE"
                    ? "Завершена"
                    : "Новая"}
                </span>

                <button
                  onClick={() => complete(s.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg"
                >
                  Завершить
                </button>

              </div>

            </div>

          ))}

          {!moscowShipments.length && (
            <div className="text-slate-500">
              Нет активных московских заявок
            </div>
          )}

        </div>

      </div>

      <div className="bg-white border rounded-xl p-6">

  <h2 className="font-bold text-lg mb-4">
    Карта активных маршрутов
  </h2>

  <DashboardMap
    shipments={moscowShipments}
  />

</div>

    </div>
  );
}