let loaded = false;
let loadingPromise: Promise<void> | null = null;

export function loadYandexMap(): Promise<void> {
  if (loaded) return Promise.resolve();
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src =
      "https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=b250f01a-b19f-4189-aee8-f65a319f6976";

    script.onload = () => {
      loaded = true;
      resolve();
    };

    script.onerror = reject;

    document.body.appendChild(script);
  });

  return loadingPromise;
}