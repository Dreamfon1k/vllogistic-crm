export async function geocode(address: string, apiKey: string) {
  const url = `https://geocode-maps.yandex.ru/1.x/?apikey=${apiKey}&format=json&geocode=${encodeURIComponent(address)}`;

  const res = await fetch(url);

console.log("YANDEX STATUS:", res.status);

const data = await res.json();

console.log(
  JSON.stringify(data, null, 2)
);

  const pos =
    data?.response?.GeoObjectCollection?.featureMember?.[0]
      ?.GeoObject?.Point?.pos;

  if (!pos) return null;

  const [lng, lat] = pos.split(" ");

  return {
    lat: Number(lat),
    lng: Number(lng),
  };
}

