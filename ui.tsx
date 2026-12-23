import React, { useState as state, useEffect } from "react";
import { Menu, X, Heart, ArrowUpRight, Sun, Moon } from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
export { state, Heart, ArrowUpRight };
export const money = (n) => Math.round(n).toLocaleString("ru") + " ₸";
const prefix =
  location.pathname.split("/").slice(0, -1).join("/") +
  document.title.split(" —")[0];
export function useStore(key, init): any {
  const [v, set] = state(
    () => JSON.parse(localStorage.getItem(prefix + key) ?? "null") ?? init,
  );
  return [
    v,
    (x) => {
      try {
        localStorage.setItem(prefix + key, JSON.stringify(x));
        set(x);
      } catch {
        alert("Storage full");
      }
    },
  ];
}
export function useRoute() {
  const [r, set] = state(location.hash.slice(1) || "home");
  useEffect(() => {
    window.onhashchange = () => {
      set(location.hash.slice(1) || "home");
      window.scrollTo(0, 0);
    };
  }, []);
  return r;
}
export function Shell({
  brand,
  links,
  r,
  actions,
  children,
  footer,
  theme = false,
}: any) {
  const [open, toggle] = state(false),
    [dark, D] = useStore("night", false);
  useEffect(() => {
    document.body.classList.toggle("night", dark);
  }, [dark]);
  useEffect(() => {
    toggle(false);
    const io = new IntersectionObserver((es) =>
      es.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("seen");
      }),
    );
    document.querySelectorAll("section").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [r]);
  const nav = Object.entries(links).map(([k, v]: any) => (
    <a
      key={k}
      aria-current={r === k ? "page" : undefined}
      href={"#" + k}
      onClick={() => toggle(false)}
    >
      {v}
    </a>
  ));
  return (
    <>
      <header>
        <a className="brand" href="#home">
          <img src="./logo.svg" alt="" />
          {brand}
        </a>
        <nav className={open ? "open" : ""}>{nav}</nav>
        {actions}
        {theme && (
          <button aria-label="Theme" onClick={() => D(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
        )}
        <button
          className="burger"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <main key={r}>
        {children ?? (
          <h1>
            404 · <a href="#home">{brand}</a>
          </h1>
        )}
      </main>
      <footer>
        <div className="row">{nav}</div>
        {footer}
      </footer>
    </>
  );
}
export function Modal({ close, children }: any) {
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <article>
        <button aria-label="Close" className="close" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  );
}
export function Gallery({ images }: any) {
  const [i, I] = state(-1);
  return (
    <div className="grid">
      {images.map((src, j) => (
        <button key={j} onClick={() => I(j)}>
          <img loading="lazy" src={src} alt={"Photo " + (j + 1)} />
        </button>
      ))}
      {i >= 0 && (
        <Modal close={() => I(-1)}>
          <img src={images[i]} alt="Zoom" />
          <button onClick={() => I((i + images.length - 1) % images.length)}>
            ←
          </button>{" "}
          {i + 1} / {images.length}{" "}
          <button onClick={() => I((i + 1) % images.length)}>→</button>
        </Modal>
      )}
    </div>
  );
}
export function Lead({
  labels = "Имя|Телефон|Комментарий|Оставить заявку|Демо · данные не отправлены|Доставлено|Ошибка отправки",
  extra = null,
  done = null,
  context = "",
  demo = false,
}: any) {
  const l = labels.split("|"),
    [msg, M] = state(""),
    [busy, B] = state(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let o = Object.fromEntries(new FormData(e.currentTarget));
        if (done) {
          done(o);
          return;
        }
        const url = import.meta.env.VITE_ENDPOINT;
        if (!url || demo) return M(l[4]);
        B(true);
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...o, context }),
          });
          M(res.ok && (await res.json()).ok ? l[5] : l[6]);
        } catch {
          M(l[6]);
        } finally {
          B(false);
        }
      }}
    >
      {extra}
      <label>
        {l[0]}
        <input required name="name" pattern=".*\S.*" maxLength={70} />
      </label>
      <label>
        {l[1]}
        <input
          type="tel"
          required
          placeholder="+7 (701) 123-45-67"
          minLength={18}
          name="phone"
          onInput={(e) => {
            let t = e.currentTarget,
              d = t.value.replace(/\D/g, "").replace(/^[78]/, "").slice(0, 10);
            t.value = d
              ? "+7 (" +
                d.slice(0, 3) +
                (d.length > 3 ? ") " + d.slice(3, 6) : "") +
                (d.length > 6 ? "-" + d.slice(6, 8) : "") +
                (d.length > 8 ? "-" + d.slice(8) : "")
              : "";
            t.setCustomValidity(
              d.length === 10 && /^[67]/.test(d) ? "" : "+7 (701) 123-45-67",
            );
          }}
        />
      </label>
      <label>
        {l[2]}
        <textarea name="comment" maxLength={500} />
      </label>
      <input hidden tabIndex={-1} name="website" />
      <button className="cta" disabled={busy}>
        {busy ? "…" : l[3]}
      </button>
      <p role="status">{msg}</p>
    </form>
  );
}
