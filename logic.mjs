export const cats =
  "Ноутбуки|Видеокарты|Процессоры|Материнские платы|Память RAM|SSD|Мониторы|Клавиатуры|Мыши|Наушники|Блоки питания|Корпуса|Охлаждение".split(
    "|",
  );
export const initial = [
  "ASUS TUF A15;Lenovo Legion 5;Acer Nitro V;MSI Katana;HP Victus",
  "MSI RTX 4060;ASUS RTX 4070;Gigabyte RTX 4080;Sapphire RX 7800 XT;MSI RTX 4090",
  "AMD Ryzen 5 7600;Intel Core i5 12400;AMD Ryzen 5 5600;Intel Core i7 13700;AMD Ryzen 7 7700",
  "ASUS B650 Plus;MSI B660M D4;Gigabyte B550M;ASUS Z790 Prime;MSI B650M",
  "Kingston Fury;Crucial Pro;Corsair Vengeance;G.Skill Ripjaws;ADATA XPG",
  "Samsung 980;Kingston NV2;Crucial P3;WD Black SN850X;Samsung 990 Pro",
  "LG UltraGear;ASUS TUF;AOC Gaming;Dell UltraSharp;MSI Optix",
  "Logitech G Pro;Razer Huntsman;HyperX Alloy;Keychron K2;ASUS ROG",
  "Razer Viper;Logitech G305;ASUS Gladius;HyperX Pulsefire;Logitech G502",
  "HyperX Cloud II;Logitech G435;Razer Kraken;Sony WH-1000XM5;SteelSeries Arctis",
  "Corsair RM750;MSI MAG A550;DeepCool PK650;ASUS ROG 850;Corsair RM1000",
  "NZXT H7;CoolerMaster Q300L;DeepCool Matrexx 30;Corsair 4000D;NZXT H5",
  "DeepCool AK400;ID-Cooling SE;Arctic Freezer;Noctua NH-D15;Thermalright Peerless",
].flatMap((s, c) =>
  s.split(";").map((name, j) => {
    let spec = [
      "15.6″ RTX 4050,16″ RTX 4070,15″ RTX 4050,17″ RTX 4060,16″ RTX 3050",
      "245,300,342,320,358",
      "AM5,LGA1700,AM4,LGA1700,AM5",
      "AM5,LGA1700,AM4,LGA1700,AM5",
      "DDR5,DDR4,DDR5,DDR4,DDR5",
      "500 GB,1 TB,2 TB,1 TB,4 TB",
      "27″ 165 Hz,24″ 144 Hz,27″ 180 Hz,32″ 60 Hz,27″ 165 Hz",
      "TKL,Optical,RGB,75%,Wireless",
      "58 g,99 g,89 g,59 g,121 g",
      "USB,Wireless,3.5 mm,Bluetooth,USB",
      "750,550,650,850,1000",
      "400,360,250,360,365",
      "AM5 AM4,LGA1700,AM4,LGA1700 AM5 AM4,AM5 LGA1700",
    ][c].split(",")[j];
    let watts =
      c === 1
        ? [115, 200, 320, 263, 450][j]
        : c === 2
          ? [88, 117, 76, 219, 88][j]
          : c === 12
            ? [180, 150, 120, 250, 210][j]
            : 0;
    let ram = c === 3 ? ["DDR5", "DDR4", "DDR4", "DDR5", "DDR5"][j] : "",
      size =
        c === 3 || c === 11
          ? [1, 2].includes(j) || (c === 3 && j === 4)
            ? "mATX"
            : "ATX"
          : "";
    return {
      id: c * 5 + j,
      name,
      category: c,
      img: c + ".webp",
      price:
        [480, 195, 89, 84, 44, 29, 125, 48, 32, 54, 47, 39, 21][c] * 1000 +
        [0, 16, 30, 58, 82][j] * (c === 1 ? 9000 : 800),
      spec,
      ram,
      size,
      watts,
    };
  }),
);
export function details(x) {
  return [
    x.spec +
      ([1, 11].includes(x.category) ? " мм" : x.category === 10 ? " Вт" : ""),
    x.ram,
    x.size,
    x.watts ? x.watts + " Вт" : "",
    x.category === 4
      ? "32 GB"
      : x.category === 0
        ? "16 GB / 512 GB"
        : x.category === 5
          ? "M.2 NVMe"
          : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export const slots = [2, 1, 3, 4, 5, 10, 11, 12];
export function check([cpu, gpu, mb, ram, ssd, psu, box, cool]) {
  const power = 80 + (cpu?.watts || 0) + (gpu?.watts || 0),
    errors = [];
  if (cpu && mb && cpu.spec !== mb.spec) errors.push("Разные сокеты");
  if (mb && ram && mb.ram !== ram.spec) errors.push("Проверьте DDR4 / DDR5");
  if (psu && +psu.spec < power * 1.2)
    errors.push("Недостаточная мощность БП с запасом 20%");
  if (gpu && box && +gpu.spec > +box.spec)
    errors.push("Видеокарта слишком длинная");
  if (mb && box && mb.size === "ATX" && box.size === "mATX")
    errors.push("Плата ATX не войдёт в корпус");
  if (
    cpu &&
    cool &&
    (!cool.spec.split(" ").includes(cpu.spec) || cool.watts < cpu.watts)
  )
    errors.push("Не подходит охлаждение");
  return { power, errors };
}
export const total = (sum, promo, delivery) =>
  Math.round(sum * (promo === "DEMO10" ? 0.9 : 1)) + delivery;
