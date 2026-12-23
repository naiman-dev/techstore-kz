import React, { useState } from "react";
export default function Admin({ items, save, initial }: any) {
  const [x, S] = useState<any>(null),
    [error, E] = useState("");
  function valid(a) {
    let t = initial[0];
    return (
      Array.isArray(a) &&
      a.length &&
      new Set(a.map((y) => y.id)).size === a.length &&
      a.every(
        (y) =>
          Object.keys(t).every((k) => typeof t[k] === typeof y[k]) &&
          Number.isSafeInteger(y.id) &&
          y.id >= 0 &&
          y.price > 0 &&
          y.name.trim() &&
          /^(\d+\.webp|data:image\/(webp|png|jpeg);base64,[\w+/=]+)$/.test(
            y.img,
          ),
      )
    );
  }
  function apply(a) {
    try {
      if (!valid(a)) throw Error();
      save(a);
      S(null);
      E("");
    } catch {
      E("Проверьте поля, ID, цену и изображение");
    }
  }
  return (
    <section>
      <h1>CMS · Demo</h1>
      <p>
        Изменения только в этом браузере. Для перевода используйте разделитель |
        в порядке RU, KZ, EN.
      </p>
      <div className="row">
        <button
          className="cta"
          onClick={() =>
            S({
              ...items[0],
              id: Math.max(...items.map((y) => y.id)) + 1,
              name: "",
            })
          }
        >
          Создать
        </button>
        <a
          download="catalog.json"
          href={
            "data:application/json;charset=utf-8," +
            encodeURIComponent(JSON.stringify(items))
          }
        >
          Экспорт JSON
        </a>
        <label>
          Импорт JSON
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              try {
                let a = JSON.parse(await e.target.files[0].text());
                if (confirm("Заменить каталог?")) apply(a);
              } catch {
                E("Ошибка JSON");
              }
            }}
          />
        </label>
        <button onClick={() => confirm("Сбросить каталог?") && apply(initial)}>
          Сбросить
        </button>
      </div>
      <b role="alert">{error}</b>
      {x ? (
        <div className="split">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              apply([...items.filter((y) => y.id !== x.id), x]);
            }}
          >
            {Object.keys(x)
              .filter((k) => !["id", "img"].includes(k))
              .map((k) => (
                <label key={k}>
                  {k}
                  <input
                    required={!["ram", "size"].includes(k)}
                    type={typeof x[k] == "number" ? "number" : "text"}
                    value={x[k]}
                    onChange={(e) =>
                      S({
                        ...x,
                        [k]:
                          typeof x[k] == "number"
                            ? +e.target.value
                            : e.target.value,
                      })
                    }
                  />
                </label>
              ))}
            <label>
              Изображение до 400 КБ
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  let f = e.target.files[0];
                  if (!f || f.size > 400000) return E("До 400 КБ");
                  let reader = new FileReader();
                  reader.onload = () => S({ ...x, img: reader.result });
                  reader.readAsDataURL(f);
                }}
              />
            </label>
            <button className="cta">Сохранить</button>
            <button type="button" onClick={() => S(null)}>
              Назад
            </button>
          </form>
          <div>
            <img src={x.img} alt="Preview" />
            <h2>{x.name}</h2>
            {x.price} ₸
          </div>
        </div>
      ) : (
        items.map((y) => (
          <div className="row line" key={y.id}>
            <button onClick={() => S(y)}>{y.name} ↗</button>
            <button
              disabled={items.length === 1}
              onClick={() =>
                confirm("Удалить?") && apply(items.filter((a) => a !== y))
              }
            >
              Удалить
            </button>
          </div>
        ))
      )}
    </section>
  );
}
