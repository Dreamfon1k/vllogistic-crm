"use client";

import { useEffect, useState } from "react";

export default function DashboardMap() {
  const [routes, setRoutes] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/dashboard/routes")
      .then((r) => r.json())
      .then(setRoutes);
  }, []);

  useEffect(() => {
    if (!routes.length) return;

    const script = document.createElement("script");

    script.src = `https://api-maps.yandex.ru/2.1/?apikey=${process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY}&lang=ru_RU`;

    script.onload = () => {
      const ymaps = (window as any).ymaps;

      ymaps.ready(() => {
        const map = new ymaps.Map("route-container", {
          center: [55.75, 37.61],
          zoom: 8,
        });

        routes.forEach((s) => {
          if (
            !s.startLat ||
            !s.startLng ||
            !s.endLat ||
            !s.endLng
          ) {
            return;
          }

          const route = new ymaps.multiRouter.MultiRoute(
  {
    referencePoints: [
      [s.startLat, s.startLng],
      [s.endLat, s.endLng],
    ],
    params: {
      routingMode: "auto",
    },
  },
  {
    boundsAutoApply: false,

    routeActiveStrokeWidth: 5,
    routeActiveStrokeColor: "#2563eb",

    routeStrokeWidth: 4,
    routeStrokeColor: "#60a5fa",
  }
);

route.model.events.add("requestsuccess", () => {
  console.log(
    "Маршрут построен:",
    s.origin,
    "→",
    s.destination
  );
});

route.model.events.add("requestfail", (e: any) => {
  console.log(
    "Ошибка маршрута:",
    s.origin,
    s.destination,
    e
  );
});

map.geoObjects.add(route);

          map.geoObjects.add(
            new ymaps.Placemark(
              [s.startLat, s.startLng],
              {
                balloonContent: `
                  <b>Загрузка</b><br/>
                  ${s.origin}
                `,
              }
            )
          );

          map.geoObjects.add(
            new ymaps.Placemark(
              [s.endLat, s.endLng],
              {
                balloonContent: `
                  <b>${s.customer}</b><br/>
                  ${s.origin} → ${s.destination}<br/>
                  Паллеты: ${s.pallets}<br/>
                  Короба: ${s.boxes}
                `,
              }
            )
          );
        });
      });
    };

    document.body.appendChild(script);
  }, [routes]);

  return (
    <div
      id="route-container"
      style={{
        width: "100%",
        height: "700px",
      }}
    />
  );
}