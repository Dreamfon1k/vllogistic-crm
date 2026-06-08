import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.warehouse.createMany({
    data: [
      {
        name: "Коледино",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Подольск",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Подольск 2",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Подольск 3",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Электросталь",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Обухово",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Белая Дача",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Щербинка",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Гривно",
        city: "Москва",
        type: "MOSCOW",
      },
        {
        name: "Домодедово",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Ногинск",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Кавказский Хаб",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Волгоградский ХАБ",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Осташковский",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Чермянский",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Царицино",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Дзержинский",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Чехов 1",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Чехов 2",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Чашниково",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Хоругвино",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Радумля",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Никольское",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Алексин (Тула)",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Рязань (Тюшевское)",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Владимир (Воршинское)",
        city: "Москва",
        type: "MOSCOW",
      },
      {
        name: "Шушары",
        city: "Санкт-Петербург",
        type: "REGION",
      },
      {
        name: "Казань",
        city: "Казань",
        type: "REGION",
      },
      {
        name: "Краснодар",
        city: "Краснодар",
        type: "REGION",
      },
      {
        name: "Невинномысск",
        city: "Невинномысск",
        type: "REGION",
      },
       {
        name: "Воронеж",
        city: "Воронеж",
        type: "REGION",
      },
       {
        name: "Котовск",
        city: "Котовск",
        type: "REGION",
      },
       {
        name: "Пенза",
        city: "Пенза",
        type: "REGION",
      },
       {
        name: "Новосемейкино",
        city: "Новосемейкино",
        type: "REGION",
      },
       {
        name: "Екатеринбург",
        city: "Екатеринбург",
        type: "REGION",
      },
       {
        name: "Сарапул",
        city: "Сарапул",
        type: "REGION",
      },
    ],
  });
}

main();