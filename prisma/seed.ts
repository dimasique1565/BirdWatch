import { PrismaClient, SpeciesKind } from "@prisma/client";

const prisma = new PrismaClient();

const species = [
  {
    name: "Синица большая",
    kind: SpeciesKind.BIRD,
    description:
      "Небольшая певчая птица с жёлто-зелёным оперением и чёрной полоской на голове. Часто встречается у кормушек зимой.",
    wikiUrl: "https://ru.wikipedia.org/wiki/Синица_большая",
  },
  {
    name: "Сорока обыкновенная",
    kind: SpeciesKind.BIRD,
    description:
      "Крупная чёрно-белая птица с длинным хвостом. Очень умная, узнаваема по характерному щёлканью.",
    wikiUrl: "https://ru.wikipedia.org/wiki/Сорока_обыкновенная",
  },
  {
    name: "Утка кряква",
    kind: SpeciesKind.BIRD,
    description:
      "Самая распространённая дикая утка. Самец с зелёной головой, самка — пёстрая, маскирующаяся.",
    wikiUrl: "https://ru.wikipedia.org/wiki/Кряква",
  },
  {
    name: "Белка обыкновенная",
    kind: SpeciesKind.ANIMAL,
    description:
      "Рыжий зверёк с пушистым хвостом. Любит дубовые аллеи и активно запасает орехи осенью.",
    wikiUrl: "https://ru.wikipedia.org/wiki/Белка_обыкновенная",
  },
  {
    name: "Ёж обыкновенный",
    kind: SpeciesKind.ANIMAL,
    description:
      "Ночной зверёк с иглами. Питается насекомыми и слизнями, часто встречается в кустарниках.",
    wikiUrl: "https://ru.wikipedia.org/wiki/Ёж_обыкновенный",
  },
  {
    name: "Заяц-русак",
    kind: SpeciesKind.ANIMAL,
    description:
      "Крупный заяц с длинными ушами. Предпочитает открытые лужайки и опушки парка.",
    wikiUrl: "https://ru.wikipedia.org/wiki/Заяц-русак",
  },
];

async function main() {
  const count = await prisma.species.count();
  if (count > 0) {
    console.log("База уже заполнена, пропуск.");
    return;
  }

  for (const s of species) {
    await prisma.species.create({ data: s });
  }

  await prisma.observation.create({
    data: {
      nickname: "Наблюдатель",
      description: "Стая синиц у кормушки у главной аллеи.",
      latitude: 55.7558,
      longitude: 37.6173,
      speciesId: (await prisma.species.findFirst({ where: { name: "Синица большая" } }))!.id,
    },
  });

  console.log("Добавлено видов:", species.length);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
