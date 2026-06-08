let loaded = false;

export function loadYmaps(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return;

    if (window.ymaps) {
      resolve();
      return;
    }

    if (loaded) return;

    loaded = true;

    const script = document.createElement("script");

    script.src = `https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=${process.env.NEXT_PUBLIC_YANDEX_MAPS_KEY}`;

    script.onload = () => resolve();

    document.body.appendChild(script);
  });
}