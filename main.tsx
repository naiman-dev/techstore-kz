import React, { lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Shell,
  Gallery,
  Lead,
  useRoute,
  useStore,
  state,
  money,
  Heart,
  ArrowUpRight,
} from "./ui";
import { ShoppingBag, Scale, Search, Cpu } from "lucide-react";
import { initial, cats, check, slots, total, details } from "./logic.mjs";
const Admin = lazy(() => import("./admin"));
function App() {
  const r = useRoute(),
    [a, A] = useStore("data", initial),
    [cart, B] = useStore("cart", {}),
    [fav, F] = useStore("fav", []),
    [cmp, C] = useStore("cmp", []),
    [seen, V] = useStore("view", []),
    [orders, O] = useStore("orders", []),
    [kit, K] = useStore("kit", {}),
    [promo, P] = useStore("promo", ""),
    [delivery, D] = useStore("delivery", 0);
  const [q, Q] = state(""),
    [brand, H] = state(""),
    [spec, S] = state(""),
    [min, M] = state(""),
    [max, X] = state(""),
    [sort, T] = state(""),
    [num, N] = state(0);
  const [page, arg] = r.split("/"),
    find = (id) => a.find((x) => x.id === +id),
    item = find(arg),
    lines = a.filter((x) => cart[x.id]),
    sum = lines.reduce((s, x) => s + cart[x.id] * x.price, 0),
    amount = total(sum, promo, delivery),
    count = lines.reduce((s, x) => s + cart[x.id], 0);
  useEffect(() => {
    N(0);
    H("");
    S("");
    M("");
    X("");
    if (item && page === "product")
      V([item.id, ...seen.filter((id) => id !== item.id)].slice(0, 8));
  }, [r]);
  function add(xs) {
    let b = { ...cart };
    for (let x of xs) b[x.id] = (b[x.id] || 0) + 1;
    B(b);
  }
  const toggle = (list, set, id) =>
    set(list.includes(id) ? list.filter((i) => i !== id) : [...list, id]);
  const actions = (x) => (
    <div className="row">
      <button className="cta" onClick={() => add([x])}>
        {cart[x.id] ? "В корзине " + cart[x.id] + " · +1" : "В корзину"}
      </button>
      <button
        aria-label="Избранное"
        aria-pressed={fav.includes(x.id)}
        onClick={() => toggle(fav, F, x.id)}
      >
        <Heart />
      </button>
      <button
        aria-label="Сравнить"
        aria-pressed={cmp.includes(x.id)}
        disabled={cmp.length >= 4 && !cmp.includes(x.id)}
        onClick={() => toggle(cmp, C, x.id)}
      >
        <Scale />
      </button>
    </div>
  );
  const grid = (xs) =>
    xs.length ? (
      <div className="grid">
        {xs.map((x) => (
          <article key={x.id}>
            <a href={"#product/" + x.id}>
              <img loading="lazy" src={x.img} alt={x.name} />
              <small>{cats[x.category]}</small>
              <h3>{x.name}</h3>
            </a>
            <p>{details(x)}</p>
            <strong>{money(x.price)}</strong>
            {actions(x)}
          </article>
        ))}
      </div>
    ) : (
      <p>
        Здесь пока пусто. <a href="#catalog">В каталог →</a>
      </p>
    );
  const categories = (
    <div className="categories">
      {cats.map((v, j) => (
        <a key={v} href={"#catalog/" + j}>
          <img loading="lazy" src={j + ".webp"} alt="" />
          {v}
        </a>
      ))}
    </div>
  );
  const match = a.filter((x) =>
    (x.name + " " + cats[x.category] + " " + details(x))
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  const search = (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        location.hash = "search";
        N(0);
      }}
    >
      <input
        list="suggest"
        placeholder="Поиск техники и комплектующих"
        value={q}
        onChange={(e) => {
          Q(e.target.value);
          N(0);
        }}
      />
      <datalist id="suggest">
        {match.slice(0, 7).map((x) => (
          <option key={x.id}>{x.name}</option>
        ))}
      </datalist>
      <button aria-label="Поиск">
        <Search />
      </button>
    </form>
  );
  const base =
    page === "search"
      ? match
      : a.filter((x) => arg === undefined || x.category === +arg);
  const filtered = base
    .filter(
      (x) =>
        (!brand || x.name.split(" ")[0] === brand) &&
        (!spec || x.spec === spec) &&
        x.price >= +min &&
        (!max || x.price <= +max),
    )
    .sort((x, y) => +sort * (x.price - y.price));
  const select = (title, value, set, options) => (
    <select
      aria-label={title}
      value={value}
      onChange={(e) => {
        set(e.target.value);
        N(0);
      }}
    >
      <option value="">{title}</option>
      {[...new Set<string>(options)].map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
  const catalog = (
    <>
      <h1>
        {page === "search" ? "Результаты поиска" : cats[arg] || "Каталог"}
      </h1>
      <div className="row">
        {select(
          "Производитель",
          brand,
          H,
          base.map((x) => x.name.split(" ")[0]),
        )}
        {select(
          "Параметры",
          spec,
          S,
          base.map((x) => x.spec),
        )}
        <input
          type="number"
          placeholder="Цена от"
          value={min}
          onChange={(e) => {
            M(e.target.value);
            N(0);
          }}
        />
        <input
          type="number"
          placeholder="Цена до"
          value={max}
          onChange={(e) => {
            X(e.target.value);
            N(0);
          }}
        />
        <select
          aria-label="Сортировка"
          value={sort}
          onChange={(e) => T(e.target.value)}
        >
          <option value="">По умолчанию</option>
          <option value="1">Сначала дешевле</option>
          <option value="-1">Сначала дороже</option>
        </select>
      </div>
      {grid(filtered.slice(num * 12, num * 12 + 12))}
      {Array.from({ length: Math.ceil(filtered.length / 12) }, (_, i) => (
        <button
          key={i}
          disabled={i === num}
          onClick={() => {
            N(i);
            scrollTo(0, 0);
          }}
        >
          {i + 1}
        </button>
      ))}
    </>
  );
  const parts = slots.map((c) => find(kit[c])),
    { power, errors } = check(parts);
  const pc = (
    <>
      <h1>Соберите свой ПК</h1>
      <div className="split">
        <form>
          {slots.map((c) => (
            <label key={c}>
              {cats[c]}
              <select
                value={kit[c] ?? ""}
                onChange={(e) =>
                  K({ ...kit, [c]: e.target.value || undefined })
                }
              >
                <option value="">Выбрать</option>
                {a
                  .filter((x) => x.category === c)
                  .map((x) => (
                    <option value={x.id} key={x.id}>
                      {x.name} / {details(x)} / {money(x.price)}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </form>
        <article>
          <Cpu size={48} />
          <h2>{money(parts.reduce((s, x) => s + (x?.price || 0), 0))}</h2>
          <p>Расчётная нагрузка ≈ {power} Вт</p>
          {errors.map((e) => (
            <p key={e}>⚠ {e}</p>
          ))}
          <button
            className="cta"
            disabled={!!errors.length || !parts.every(Boolean)}
            onClick={() => {
              add(parts);
              location.hash = "cart";
            }}
          >
            Вся сборка в корзину
          </button>
        </article>
      </div>
    </>
  );
  const basket = (
    <>
      <h1>Корзина</h1>
      {lines.map((x) => (
        <div key={x.id} className="line row">
          <a href={"#product/" + x.id}>{x.name}</a>
          <span>
            <button onClick={() => B({ ...cart, [x.id]: cart[x.id] - 1 })}>
              −
            </button>
            {cart[x.id]}
            <button onClick={() => add([x])}>+</button>
          </span>
          {money(x.price * cart[x.id])}
          <button onClick={() => B({ ...cart, [x.id]: 0 })}>Удалить</button>
        </div>
      ))}
      {!count ? (
        grid([])
      ) : (
        <>
          <div className="row">
            <input
              aria-label="Промокод"
              placeholder="Промокод DEMO10"
              value={promo}
              onChange={(e) => P(e.target.value.toUpperCase())}
            />
            {promo && (promo === "DEMO10" ? "−10%" : "Код не найден")}
            <select
              aria-label="Доставка"
              value={delivery}
              onChange={(e) => D(+e.target.value)}
            >
              <option value="0">Самовывоз · 0 ₸</option>
              <option value="1800">Алматы · 1800 ₸</option>
              <option value="3500">Казахстан · 3500 ₸</option>
            </select>
          </div>
          <h2>Итого {money(amount)}</h2>
          {page === "checkout" ? (
            <Lead
              labels="Имя|Телефон|Пожелания|Создать демозаказ"
              extra={
                delivery > 0 ? (
                  <label>
                    Адрес доставки
                    <input required />
                  </label>
                ) : null
              }
              done={() => {
                O([
                  {
                    id: crypto.randomUUID().slice(0, 8),
                    amount,
                    items: lines
                      .map((x) => x.name + " × " + cart[x.id])
                      .join(", "),
                    date: new Date().toLocaleDateString(),
                  },
                  ...orders,
                ]);
                B({});
                P("");
                location.hash = "orders";
              }}
            />
          ) : (
            <a className="cta" href="#checkout">
              Оформить демозаказ
            </a>
          )}
        </>
      )}
    </>
  );
  const pages = {
    home: (
      <>
        <div className="banner">
          <small>TECHSTORE LAB / PC BUILDER</small>
          <h1>
            Собери ПК
            <br />
            под себя<span>.</span>
          </h1>
          <p>
            Проверим совместимость компонентов
            <br /> и рассчитаем мощность.
          </p>
          <a className="cta" href="#pc">
            Начать сборку <ArrowUpRight />
          </a>
        </div>
        <h2>Категории</h2>
        {categories}
        <h2>Выбор редакции</h2>
        {grid([0, 6, 31, 45].map(find).filter(Boolean))}
      </>
    ),
    catalog,
    search: catalog,
    categories: (
      <>
        <h1>Категории</h1>
        {categories}
      </>
    ),
    pc,
    product: item && (
      <div className="split">
        <Gallery images={[item.img]} />
        <div>
          <small>{cats[item.category]}</small>
          <h1>{item.name}</h1>
          <p>{details(item)}</p>
          <label>
            Вариант
            <select
              value={item.id}
              onChange={(e) => (location.hash = "product/" + e.target.value)}
            >
              {a
                .filter((x) => x.category === item.category)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name} · {x.spec}
                  </option>
                ))}
            </select>
          </label>
          <h2>{money(item.price)}</h2>
          {actions(item)}
        </div>
      </div>
    ),
    cart: basket,
    checkout: basket,
    fav: (
      <>
        <h1>Избранное</h1>
        {grid(a.filter((x) => fav.includes(x.id)))}
      </>
    ),
    compare: (
      <>
        <h1>Сравнение · {cmp.length}/4</h1>
        {grid(a.filter((x) => cmp.includes(x.id)))}
      </>
    ),
    account: (
      <>
        <h1>Гость</h1>
        <a className="cta" href="#orders">
          История заказов
        </a>
        <h2>Вы смотрели</h2>
        {grid(seen.map(find).filter(Boolean))}
      </>
    ),
    orders: (
      <>
        <h1>Мои демозаказы</h1>
        {!orders.length && "Заказов пока нет"}
        {orders.map((o) => (
          <article key={o.id}>
            <h3>
              № {o.id} · {o.date}
            </h3>
            {o.items} · {money(o.amount)}
          </article>
        ))}
      </>
    ),
    delivery: (
      <>
        <h1>Доставка и оплата</h1>Самовывоз бесплатно, курьер по Алматы 1 800 ₸,
        по Казахстану 3 500 ₸. Оплата отключена.
      </>
    ),
    warranty: (
      <>
        <h1>Гарантия</h1>Для обращения подготовьте номер заказа, модель и
        описание неисправности. В демоверсии гарантийные обязательства
        отсутствуют.
      </>
    ),
    contacts: (
      <>
        <h1>Поддержка · Алматы</h1>
        <Lead demo />
      </>
    ),
    admin: (
      <Suspense fallback="…">
        <Admin items={a} save={A} initial={initial} />
      </Suspense>
    ),
  };
  return (
    <Shell
      r={r}
      theme
      brand="TechStore.kz"
      links={{
        catalog: "Каталог",
        categories: "Категории",
        pc: "Конфигуратор",
        account: "Кабинет",
      }}
      actions={
        <>
          <a aria-label="Избранное" href="#fav">
            <Heart />
          </a>
          <a aria-label="Сравнение" href="#compare">
            <Scale />
          </a>
          <a href="#cart" aria-label={"Корзина " + count}>
            <ShoppingBag />
            {count}
          </a>
        </>
      }
      footer={
        <div className="row">
          <a href="#delivery">Доставка и оплата</a>
          <a href="#warranty">Гарантия</a>
          <a href="#contacts">Контакты</a>
          <a href="#admin">CMS</a>
        </div>
      }
    >
      <section>
        <div className="row line">
          {search}
          <small>Демо · условные цены и фото · без оплаты</small>
        </div>
        {pages[page] || <h1>404</h1>}
      </section>
    </Shell>
  );
}
createRoot(document.getElementById("root")).render(<App />);
