"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";


export default function ShipmentsPage() {
  const router = useRouter();

  

  const { data: session } = useSession();
  const role = session?.user?.role;

  const [shipments, setShipments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);

  const [searchCustomer, setSearchCustomer] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");

  const [showCreate, setShowCreate] = useState(false);
  const [showView, setShowView] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<any>(null);

  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState<any>(null);


  const [form, setForm] = useState<any>({
  customerId: "",
  warehouseId: "",
  warehouseType: "MOSCOW",

  origin: "",
  loadingDate: "",
  loadingTime: "",
  unloadingDate: "",

  pallets: 0,
  boxes: 0,
  sum: 0,

  weight: 0,
  cargoReadiness: "",
  deliveryType: "BOXES",
  needsPalletizing: false,

  comment: "",
});

const filteredWarehouses = warehouses.filter(
  (w: any) => w.type === form.warehouseType
);

  const cities = [
  ...new Set(
    shipments.map(
      (s: any) => s.warehouse?.city
    )
  ),
];

  const isFormValid =
  form.warehouseId &&
  form.origin &&
  form.loadingDate &&
  form.loadingTime &&
  form.unloadingDate &&
  (role === "ADMIN" ? form.customerId : true);

  async function safeFetch(url: string) {
  const res = await fetch(url);
  if (!res.ok) return [];
  return res.json();
}

  async function load() {
  const [s, c, w] = await Promise.all([
    fetch("/api/shipments"),
    fetch("/api/counterparties"),
    fetch("/api/warehouses"),
  ]);

  const shipments = s.ok ? await s.json() : [];
  const customers = c.ok ? await c.json() : [];
  const warehouses = w.ok ? await w.json() : [];

  setShipments(shipments);
  setCustomers(customers);
  setWarehouses(warehouses);
}

  useEffect(() => {
  load();

  const interval = setInterval(() => {
    load();
  }, 5000);

  return () => clearInterval(interval);
}, []);

 
async function markAsRead(id: string) {
  if (!id) {
    console.error("BAD ID:", id);
    return;
  }

  async function updateShipment() {

  console.log("EDIT FORM", editForm);

  const res = await fetch("/api/shipments", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(editForm),
  });

  console.log(await res.json());

  if (!res.ok) {
    alert("Ошибка обновления");
    return;
  }

  setShowEdit(false);
  setEditForm(null);
  load();
}

  const res = await fetch("/api/shipments", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: String(id),
      isRead: true,
    }),
  });

  if (!res.ok) {
    console.error("Не удалось обновить isRead");
    return;
  }

  await load();
}

  async function create() {
  const payload = {
    ...form,
    customerId: role === "ADMIN" ? form.customerId : undefined,
  };

  await fetch("/api/shipments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  setShowCreate(false);
  load();
}


  async function toggleDone(item: any) {
    await fetch("/api/shipments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        isDone: !item.isDone,
        status: !item.isDone ? "Выполнено" : "Новая",
      }),
    });

    load();
  }

  async function remove(id: string) {
    await fetch(`/api/shipments?id=${id}`, {
      method: "DELETE",
    });

    load();
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("ru-RU");
  }


  const filtered = useMemo(() => {
  return shipments.filter((s) => {
    const matchCustomer =
      !searchCustomer ||
      s.customer?.name
        ?.toLowerCase()
        .includes(searchCustomer.toLowerCase());

    const matchDate =
      !dateFilter ||
      formatDate(s.loadingDate) === formatDate(dateFilter);

    const matchType =
      typeFilter === "ALL" ||
      (typeFilter === "MOSCOW"
        ? s.warehouse?.type === "MOSCOW"
        : s.warehouse?.type === "REGION");

    const matchCity =
      cityFilter === "ALL" ||
      s.warehouse?.city === cityFilter;

    return (
      matchCustomer &&
      matchDate &&
      matchType &&
      matchCity
    );
  });
}, [
  shipments,
  searchCustomer,
  dateFilter,
  typeFilter,
  cityFilter,
]);


console.log(editForm);
  async function updateShipment() {
  const res = await fetch("/api/shipments", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editForm),
      });

      if (!res.ok) {
        alert("Ошибка обновления");
        return;
      }

      setShowEdit(false);
      setEditForm(null);
      load();
    }
  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Заявки</h1>

        <button
          onClick={() => setShowCreate(true)}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          + Добавить
        </button>
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-4 border rounded">
        <input
          placeholder="Клиент"
          className="border p-2 rounded"
          value={searchCustomer}
          onChange={(e) => setSearchCustomer(e.target.value)}
        />

        <input
          type="date"
          className="border p-2 rounded"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />

        <select
          className="border p-2 rounded"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="ALL">Все</option>
          <option value="MOSCOW">Москва</option>
          <option value="REGION">Регион</option>
        </select>
      </div>

      <select
  value={cityFilter}
  onChange={(e) =>
    setCityFilter(e.target.value)
  }
  className="border rounded-lg px-3 py-2"
>
  <option value="ALL">
    Все города
  </option>

  {cities.map((city) => (
    <option
      key={city}
      value={city}
    >
      {city}
    </option>
  ))}
</select>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">

  <table className="w-full">

    <thead className="bg-slate-100 text-slate-700">

      <tr>

        <th className="p-4 text-left">№</th>
        <th className="p-4 text-left">Клиент</th>
        <th className="p-4 text-left">Маршрут</th>
        <th className="p-4 text-left">Загрузка</th>
        <th className="p-4 text-left">Выгрузка</th>
        <th className="p-4 text-left">Паллет</th>
        <th className="p-4 text-left">Коробов</th>
        <th className="p-4 text-left">Вес</th>
        <th className="p-4 text-left">Готовность</th>
        <th className="p-4 text-left">Тип поставки</th>
        <th className="p-4 text-left">Палетирование</th>
        <th className="p-4 text-left">Сумма</th>
        <th className="p-4 text-left">Действия</th>

      </tr>

    </thead>

   <tbody> 

      {filtered.map((s) => (
        
        
        <tr
  key={s.id}
  className="border-t cursor-pointer hover:bg-gray-50"
>
  

        

          <td className="p-4 font-semibold">
            #{s.number}
          </td>

          <td className="p-4">

            <div className="font-medium">
              {s.customer?.name}
            </div>

            <div className="text-xs text-slate-500">
              {s.comment || "Без комментария"}
            </div>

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

          <td className="p-4">

            <div>
              {formatDate(s.loadingDate)}
            </div>

            <div className="text-xs text-slate-500">
              {s.loadingTime}
            </div>

          </td>

          <td className="p-4">
            {formatDate(s.unloadingDate)}
          </td>

          <td className="p-4 font-medium">
            {s.pallets}
          </td>

          <td className="p-4 font-medium">
            {s.boxes}
          </td>

          <td className="p-4 font-medium">
            {s.weight ? `${s.weight} кг` : "-"}
          </td>

          <td className="p-4">
            {s.cargoReadiness === "READY"
              ? "Готов"
              : s.cargoReadiness === "PARTIAL"
              ? "Частично"
              : s.cargoReadiness === "NOT_READY"
              ? "Не готов"
              : "-"}
          </td>

            <td className="p-4">
              {s.deliveryType === "BOXES"
                ? "Коробами"
                : s.deliveryType === "MONOPALLET"
                ? "Монопалет"
                : "Монокороба"}
            </td>

            <td className="p-4">
              {s.needsPalletizing ? "Да" : "Нет"}
            </td>

          <td className="p-4 font-semibold text-green-700">
            {s.sum?.toLocaleString("ru-RU")} ₽
          </td>

        

          <td className="p-4">
            
{showView && selectedShipment && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

    <div className="bg-white rounded-2xl w-[700px] p-6">

      <div className="flex justify-between items-center mb-6">

        <h2 className="text-2xl font-bold">
          Заявка №{selectedShipment.number}
        </h2>

        <button
          onClick={() => setShowView(false)}
          className="text-slate-500"
        >
          ✕
        </button>

      </div>

      <div className="grid grid-cols-2 gap-4">

        <div>
          <b>Клиент:</b>
          <div>{selectedShipment.customer?.name}</div>
        </div>

        <div>
          <b>Статус:</b>
          <div>
            {selectedShipment.isDone
              ? "Выполнено"
              : "Новая"}
          </div>
        </div>

        <div>
          <b>Откуда:</b>
          <div>{selectedShipment.origin}</div>
        </div>

        <div>
          <b>Куда:</b>
          <div>{selectedShipment.warehouse?.city}</div>
        </div>

        <div>
          <b>Дата загрузки:</b>
          <div>{formatDate(selectedShipment.loadingDate)}</div>
        </div>

        <div>
          <b>Время:</b>
          <div>{selectedShipment.loadingTime}</div>
        </div>

        <div>
          <b>Дата выгрузки:</b>
          <div>{formatDate(selectedShipment.unloadingDate)}</div>
        </div>

        <div>
          <b>Паллеты:</b>
          <div>{selectedShipment.pallets}</div>
        </div>

        <div>
          <b>Короба:</b>
          <div>{selectedShipment.boxes}</div>
        </div>
              <div>
            <b>Вес:</b>
            <div>{selectedShipment.weight || 0} кг</div>
      </div>

        <div>
          <b>Готовность:</b>
          <div>
            {selectedShipment.cargoReadiness === "READY"
              ? "Готов"
              : selectedShipment.cargoReadiness === "PARTIAL"
              ? "Частично"
              : selectedShipment.cargoReadiness === "NOT_READY"
              ? "Не готов"
              : "-"}
          </div>
        </div>

        <div>
          <b>Тип поставки:</b>
          <div>
            {selectedShipment.deliveryType === "BOXES"
              ? "Коробами"
              : selectedShipment.deliveryType === "MONOPALLET"
              ? "Монопалет"
              : selectedShipment.deliveryType === "MONOBOX"
              ? "Монокороба"
              : "-"}
          </div>
        </div>

        <div>
        <b>Палетирование:</b>
        <div>{selectedShipment.needsPalletizing ? "Да" : "Нет"}</div>
      </div>

        <div>
          <b>Сумма:</b>
          <div>
            {selectedShipment.sum?.toLocaleString("ru-RU")} ₽
          </div>
        </div>

              </div>

              <div className="mt-5">

                <b>Комментарий</b>

                <div className="mt-2 bg-slate-100 rounded-lg p-3">
                  {selectedShipment.comment || "Комментарий отсутствует"}
                </div>

              </div>

            </div>

          </div>
        )}
        {showEdit && editForm && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded-2xl w-[700px]">

      <h2 className="text-xl font-bold mb-4">
        Редактирование заявки #{editForm.number}
      </h2>

      <div className="grid grid-cols-2 gap-3">

        <input
          className="border p-2 rounded"
          value={editForm.origin || ""}
          onChange={(e) =>
            setEditForm({ ...editForm, origin: e.target.value })
          }
          placeholder="Откуда"
        />

                {role === "ADMIN" ? (
          <select
            className="border rounded-lg p-3 w-full"
            value={editForm.customerId || ""}
            onChange={(e) =>
              setForm({ ...form, customerId: e.target.value })
            }
          >
            <option value="">Выберите клиента</option>

            {customers.map((c: any) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        ) : (
          <div className="border rounded-lg p-3 bg-gray-100 text-gray-600">
            Ваша организация (выбрано автоматически)
          </div>
        )}

        <select
          className="border p-2 rounded"
          value={editForm.warehouseId || ""}
          onChange={(e) =>
            setEditForm({ ...editForm, warehouseId: e.target.value })
          }
        >
          {warehouses.map((w: any) => (
            <option key={w.id} value={w.id}>
              {w.city}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="border p-2 rounded"
          value={editForm.loadingDate?.slice?.(0, 10) || ""}
          onChange={(e) =>
            setEditForm({ ...editForm, loadingDate: e.target.value })
          }
        />

        <input
          type="time"
          className="border p-2 rounded"
          value={editForm.loadingTime || ""}
          onChange={(e) =>
            setEditForm({ ...editForm, loadingTime: e.target.value })
          }
        />

        <input
          type="date"
          className="border p-2 rounded"
          value={editForm.unloadingDate?.slice?.(0, 10) || ""}
          onChange={(e) =>
            setEditForm({ ...editForm, unloadingDate: e.target.value })
          }
        />

        <input
          type="number"
          className="border p-2 rounded"
          value={editForm.pallets || 0}
          onChange={(e) =>
            setEditForm({ ...editForm, pallets: e.target.value })
          }
        />

        <input
          type="number"
          className="border p-2 rounded"
          value={editForm.boxes || 0}
          onChange={(e) =>
            setEditForm({ ...editForm, boxes: e.target.value })
          }
        />

          <input
            type="number"
            className="border p-2 rounded"
            placeholder="Вес"
            value={editForm.weight || 0}
            onChange={(e) =>
              setEditForm({ ...editForm, weight: Number(e.target.value) })
            }
          />

          <select
        className="border p-2 rounded"
        value={editForm.cargoReadiness || ""}
        onChange={(e) =>
          setEditForm({ ...editForm, cargoReadiness: e.target.value })
        }
      >
        <option value="">Готовность</option>
        <option value="READY">Готов</option>
        <option value="PARTIAL">Частично</option>
        <option value="NOT_READY">Не готов</option>
      </select>

      <select
        className="border p-2 rounded"
        value={editForm.deliveryType || ""}
        onChange={(e) =>
          setEditForm({ ...editForm, deliveryType: e.target.value })
        }
      >
        <option value="BOXES">Коробами</option>
        <option value="MONOPALLET">Монопалет</option>
        <option value="MONOBOX">Монокороба</option>
      </select>

      <label className="flex items-center gap-2">
  <input
    type="checkbox"
    checked={editForm.needsPalletizing || false}
    onChange={(e) =>
      setEditForm({
        ...editForm,
        needsPalletizing: e.target.checked,
      })
    }
  />
  <span>Нужно палетирование</span>
</label>

        <input
          type="number"
          className="border p-2 rounded"
          value={editForm.sum || 0}
          onChange={(e) =>
            setEditForm({ ...editForm, sum: e.target.value })
          }
        />

      </div>

      <textarea
        className="border p-2 rounded w-full mt-3"
        value={editForm.comment || ""}
        onChange={(e) =>
          setEditForm({ ...editForm, comment: e.target.value })
        }
        placeholder="Комментарий"
      />

      <div className="flex justify-end gap-2 mt-4">

        <button
          onClick={() => setShowEdit(false)}
          className="px-4 py-2 border rounded"
        >
          Отмена
        </button>

        <button
          onClick={updateShipment}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Сохранить
        </button>

      </div>

    </div>
  </div>
)}
            <div className="flex gap-2">

  <button
  type="button"
  onClick={(e) => {
    e.nativeEvent.stopImmediatePropagation();
    e.stopPropagation();

    setSelectedShipment(s);
    setShowView(true);

    if (!s.isRead) {
      markAsRead(s.id);
    }
  }}
  className="bg-sky-500 text-white px-3 py-1 rounded-lg text-sm"
>
  Смотреть
</button>

  <button
    type="button"
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();

      setEditForm({
        ...s,
        customerId: s.customer?.id,
        warehouseId: s.warehouse?.id,
        weight: s.weight,
        cargoReadiness: s.cargoReadiness,
        deliveryType: s.deliveryType,
        needsPalletizing: s.needsPalletizing,
      });

      setShowEdit(true);
    }}
    className="bg-amber-500 text-white px-3 py-1 rounded-lg text-sm"
  >
    Изменить
  </button>

  <button
    onClick={(e) => {
      e.stopPropagation();
      remove(s.id);
    }}
    className="text-red-600"
  >
    Удалить
  </button>

</div>

          </td>

        </tr>

      ))}

    </tbody>

  </table>

</div>

      {/* CREATE MODAL */}
{showCreate && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

    <div className="bg-white rounded-2xl shadow-xl w-[700px] p-6 max-h-[90vh] overflow-y-auto">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Новая заявка</h2>

        <button
          onClick={() => setShowCreate(false)}
          className="text-slate-500 hover:text-black"
        >
          ✕
        </button>
      </div>

      {/* FORM GRID */}
      <div className="grid grid-cols-2 gap-4">

        {/* КЛИЕНТ */}
          <div>
            <label className="text-sm text-slate-500">Клиент</label>
            {role === "ADMIN" ? (
            <select
          className="border rounded-lg p-3 w-full"
          value={form.customerId || ""}
          onChange={(e) =>
            setForm({
              ...form,
              customerId: e.target.value,
            })
          }
        >
          <option value="">Выберите клиента</option>

          {customers.map((c: any) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
  ) : (
    <div className="border rounded-lg p-3 bg-gray-100 text-gray-600">
      Ваша организация (выбрано автоматически)
    </div>
  )}
        </div>

        {/* ОТКУДА */}
        <div>
          <label className="text-sm text-slate-500">Откуда</label>
          <input
            className="border rounded-lg p-3 w-full"
            placeholder="Например Подольск"
            value={form.origin}
            onChange={(e) =>
              setForm({ ...form, origin: e.target.value })
            }
          />
        </div>

        {/* ТИП СКЛАДА */}
        <div>
          <label className="text-sm text-slate-500">Тип склада</label>
          <select
            className="border rounded-lg p-3 w-full"
            value={form.warehouseType}
            onChange={(e) =>
              setForm({
                ...form,
                warehouseType: e.target.value,
                warehouseId: "",
              })
            }
          >
            <option value="MOSCOW">Москва</option>
            <option value="REGION">Регион</option>
          </select>
        </div>

        {/* СКЛАД */}
        <div>
          <label className="text-sm text-slate-500">Склад назначения</label>
          <select
            className="border rounded-lg p-3 w-full"
            value={form.warehouseId}
            onChange={(e) =>
              setForm({ ...form, warehouseId: e.target.value })
            }
          >
            <option value="">Выберите склад</option>

            {filteredWarehouses.map((w: any) => (
              <option key={w.id} value={w.id}>
                {w.city} ({w.type === "MOSCOW" ? "Москва" : "Регион"})
              </option>
            ))}
          </select>
        </div>

        {/* ДАТА */}
        <div>
          <label className="text-sm text-slate-500">Дата загрузки</label>
          <input
            type="date"
            className="border rounded-lg p-3 w-full"
            value={form.loadingDate}
            onChange={(e) =>
              setForm({ ...form, loadingDate: e.target.value })
            }
          />
        </div>

        {/* ВРЕМЯ */}
        <div>
          <label className="text-sm text-slate-500">Время загрузки</label>
          <input
            type="time"
            className="border rounded-lg p-3 w-full"
            value={form.loadingTime}
            onChange={(e) =>
              setForm({ ...form, loadingTime: e.target.value })
            }
          />
        </div>

        {/* ВЫГРУЗКА */}
        <div>
          <label className="text-sm text-slate-500">Дата выгрузки</label>
          <input
            type="date"
            className="border rounded-lg p-3 w-full"
            value={form.unloadingDate}
            onChange={(e) =>
              setForm({ ...form, unloadingDate: e.target.value })
            }
          />
        </div>

        {/* СУММА */}
        <div>
          <label className="text-sm text-slate-500">Сумма</label>
          <input
            type="number"
            className="border rounded-lg p-3 w-full"
            placeholder="15000"
            value={form.sum}
            onChange={(e) =>
              setForm({ ...form, sum: Number(e.target.value) })
            }
          />
        </div>

        {/* ПАЛЛЕТЫ */}
        <div>
          <label className="text-sm text-slate-500">Паллеты</label>
          <input
            type="number"
            className="border rounded-lg p-3 w-full"
            value={form.pallets}
            onChange={(e) =>
              setForm({ ...form, pallets: Number(e.target.value) })
            }
          />
        </div>

        {/* КОРОБА */}
        <div>
          <label className="text-sm text-slate-500">Короба</label>
          <input
            type="number"
            className="border rounded-lg p-3 w-full"
            value={form.boxes}
            onChange={(e) =>
              setForm({ ...form, boxes: Number(e.target.value) })
            }
          />
        </div>

        {/* ВЕС */}
        <div>
          <label className="text-sm text-slate-500">Вес (кг)</label>
          <input
            type="number"
            className="border rounded-lg p-3 w-full"
            value={form.weight}
            onChange={(e) =>
              setForm({ ...form, weight: Number(e.target.value) })
            }
          />
        </div>

        {/* ГОТОВНОСТЬ */}
        <div>
          <label className="text-sm text-slate-500">Готовность груза</label>
          <select
            className="border rounded-lg p-3 w-full"
            value={form.cargoReadiness}
            onChange={(e) =>
              setForm({ ...form, cargoReadiness: e.target.value })
            }
          >
            <option value="">Выберите</option>
            <option value="READY">Готов</option>
            <option value="PARTIAL">Частично</option>
            <option value="NOT_READY">Не готов</option>
          </select>
        </div>

        {/* ТИП ПОСТАВКИ */}
        <div>
          <label className="text-sm text-slate-500">Тип поставки</label>
          <select
            className="border rounded-lg p-3 w-full"
            value={form.deliveryType}
            onChange={(e) =>
              setForm({ ...form, deliveryType: e.target.value })
            }
          >
            <option value="BOXES">Коробами</option>
            <option value="MONOPALLET">Монопалет</option>
            <option value="MONOBOX">Монокороба</option>
          </select>
        </div>

      </div>
      {/* ПАЛЕТИРОВАНИЕ */}
<div className="flex items-center gap-2 mt-2">
  <input
    type="checkbox"
    checked={form.needsPalletizing}
    onChange={(e) =>
      setForm({ ...form, needsPalletizing: e.target.checked })
    }
  />
  <label className="text-sm text-slate-600">
    Нужна палетизация
  </label>
</div>

      {/* КОММЕНТАРИЙ */}
      <div className="mt-4">
        <label className="text-sm text-slate-500">Комментарий</label>

        <textarea
          rows={4}
          className="border rounded-lg p-3 w-full"
          placeholder="Комментарий к заявке..."
          value={form.comment}
          onChange={(e) =>
            setForm({ ...form, comment: e.target.value })
          }
        />
      </div>
      

      {/* КНОПКИ */}
      <div className="flex justify-end gap-3 mt-6">

        <button
          onClick={() => setShowCreate(false)}
          className="border px-5 py-2 rounded-lg"
        >
          Отмена
        </button>

        <button
          disabled={!isFormValid}
          onClick={create}
          className={`px-5 py-2 rounded-lg text-white ${
            isFormValid
              ? "bg-green-600 hover:bg-green-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Создать заявку
        </button>

      </div>

    </div>
  </div>
)}
    </div>
  );
}