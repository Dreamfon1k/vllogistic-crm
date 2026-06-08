"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ShipmentPage() {
  const params = useParams();

  const [shipment, setShipment] = useState<any>(null);

  async function removeDocument(id: string) {
  if (!confirm("Удалить документ?")) {
    return;
  }

  await fetch(`/api/documents/${id}`, {
    method: "DELETE",
  });

  setShipment({
    ...shipment,
    documents: shipment.documents.filter(
      (d: any) => d.id !== id
    ),
  });
}

  async function loadShipment() {
    const res = await fetch(
      `/api/shipments/${params.id}`
    );

    const data = await res.json();

    setShipment(data);
  }

  async function uploadDocument(
    file: File,
    type: string
  ) {
    const formData = new FormData();

    formData.append("file", file);

    const uploadRes = await fetch(
      "/api/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const uploaded =
      await uploadRes.json();

    await fetch(
      `/api/shipments/${params.id}/documents`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          type,
          fileName:
            uploaded.fileName,
          fileUrl:
            uploaded.fileUrl,
        }),
      }
    );

    await loadShipment();
  }

  useEffect(() => {
    loadShipment();
  }, []);

  if (!shipment) {
    return (
      <div className="p-6">
        Загрузка...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">

      <div className="bg-white rounded-xl border p-6">

        <h1 className="text-3xl font-bold mb-6">
          Заявка №{shipment.number}
        </h1>

        <div className="grid grid-cols-2 gap-4">

          <div>
            <b>Клиент:</b>
            <br />
            {shipment.customer?.name}
          </div>

          <div>
            <b>Маршрут:</b>
            <br />
            {shipment.origin} →{" "}
            {shipment.warehouse?.city}
          </div>

          <div>
            <b>Загрузка:</b>
            <br />
            {new Date(
              shipment.loadingDate
            ).toLocaleDateString("ru-RU")}
            {" "}
            {shipment.loadingTime}
          </div>

          <div>
            <b>Выгрузка:</b>
            <br />
            {new Date(
              shipment.unloadingDate
            ).toLocaleDateString("ru-RU")}
          </div>

          <div>
            <b>Паллет:</b>
            <br />
            {shipment.pallets}
          </div>

          <div>
            <b>Коробов:</b>
            <br />
            {shipment.boxes}
          </div>

          <div>
            <b>Вес:</b>
            <br />
            {shipment.weight} кг
          </div>

          <div>
            <b>Сумма:</b>
            <br />
            {shipment.sum} ₽
          </div>

        </div>

      </div>

      <div className="bg-white rounded-xl border p-6">

        <div className="flex justify-between items-center mb-4">

          <h2 className="font-bold text-xl">
            Документы
          </h2>

          <div className="flex gap-2">

            <label className="bg-blue-600 text-white px-3 py-2 rounded cursor-pointer">
              + Договор

              <input
                hidden
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0];

                  if (file) {
                    uploadDocument(
                      file,
                      "Договор"
                    );
                  }
                }}
              />
            </label>

            <label className="bg-green-600 text-white px-3 py-2 rounded cursor-pointer">
              + Акт

              <input
                hidden
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0];

                  if (file) {
                    uploadDocument(
                      file,
                      "Акт"
                    );
                  }
                }}
              />
            </label>

            <label className="bg-orange-600 text-white px-3 py-2 rounded cursor-pointer">
              + Счет

              <input
                hidden
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0];

                  if (file) {
                    uploadDocument(
                      file,
                      "Счет"
                    );
                  }
                }}
              />
            </label>

          </div>

        </div>

        <div className="space-y-2">

          {shipment.documents?.length ===
            0 && (
            <div className="text-gray-500">
              Документы отсутствуют
            </div>
          )}

          {shipment.documents?.map((doc: any) => (
              <div
                key={doc.id}
                className="border rounded-xl p-3 flex justify-between items-center"
              >
                <div>
                  <div className="font-semibold">
                    {doc.type}
                  </div>

                  <div className="text-sm text-slate-500">
                    {doc.fileName}
                  </div>
                </div>

                <div className="flex gap-2">

                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    className="bg-blue-600 text-white px-3 py-2 rounded"
                  >
                    Открыть
                  </a>

                  <button
                    onClick={() => removeDocument(doc.id)}
                    className="bg-red-600 text-white px-3 py-2 rounded"
                  >
                    Удалить
                  </button>

                </div>
              </div>
            ))}

        </div>

      </div>

    </div>
  );
}