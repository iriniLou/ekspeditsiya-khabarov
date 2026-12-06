/* ===== ЛОГИКА «Экспедиция „По следам Ерофея Хабарова“» ===== */
"use strict";

let solved = [];

function axis(cur) {
  return h("ol", { class: "axis", "aria-label": "Этапы экспедиции" }, DATA.slides.map((s, i) =>
    h("li", { class: (solved[i] ? "done" : "") + (i === cur ? " cur" : ""), "aria-current": i === cur ? "step" : null },
      h("span", { class: "n" }, solved[i] ? "✓" : i + 1),
      h("span", { class: "t" }, solved[i] ? s.quality : s.title))));
}

function header(i) {
  document.getElementById("progress").textContent = i >= 0 ? `Документ ${i + 1} из ${DATA.slides.length}` : "";
}

function sourceCard(s) {
  const open = () => {
    const dlg = h("dialog", { class: "src-dlg", "aria-label": s.sourceTitle },
      h("p", { class: "src-label" }, "Пересказ документа"),
      h("h3", {}, s.sourceTitle),
      h("p", { class: "src-text" }, s.source),
      h("div", { class: "actions" }, h("button", { class: "btn", type: "button", onclick: () => dlg.close() }, "Закрыть")));
    dlg.addEventListener("close", () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
  };
  return h("div", { class: "src-card visual" },
    h("img", { class: "src-ico", src: s.icon, alt: "" }),
    h("p", { class: "src-label" }, s.sourceTitle === "Исторический контекст" ? "Исторический контекст" : "Пересказ документа"),
    h("h3", { class: "src-title" }, s.sourceTitle),
    h("p", { class: "src-text" }, s.source),
    h("button", { class: "icon-btn zoom-btn", type: "button", onclick: open }, "🔍 Увеличить")
  );
}

function links(s) {
  const arr = [s.link, s.link2].filter(Boolean);
  if (!arr.length) return null;
  return h("p", { class: "src-links" }, "Источник: ", arr.map((l, k) => [k ? " · " : "", h("a", { href: l.href, target: "_blank", rel: "noopener" }, l.text)]));
}

/* ---------- экраны ---------- */
function startScreen() {
  solved = DATA.slides.map(() => false);
  header(-1);
  show(h("section", { class: "screen" },
    h("div", { class: "start-grid" },
      h("div", {},
        h("p", { class: "kicker" }, "Экспедиция"),
        h("h2", { class: "start-h" }, DATA.start.heading),
        h("p", { class: "lead" }, DATA.start.text),
        h("div", { class: "actions" }, h("button", { class: "btn big", type: "button", onclick: () => slideScreen(0) }, DATA.start.button + " →"))
      ),
      figure(DATA.start.img, DATA.start.imgAlt, DATA.start.imgCaption)
    )
  ));
}

function slideScreen(i) {
  header(i);
  const s = DATA.slides[i];
  const last = i === DATA.slides.length - 1;
  const axisBox = h("div", {}, axis(i));
  const actions = h("div", { class: "actions" });
  const q = questionBlock(s, {
    badTitle: "Пересмотрите ответ",
    onSolved: (fb, block) => {
      solved[i] = true;
      axisBox.replaceChildren(axis(i));
      block.append(h("div", { class: "discuss" }, h("b", {}, "Обсудите: "), s.discuss), links(s));
      actions.append(h("button", { class: "btn", type: "button", onclick: () => last ? finalScreen() : slideScreen(i + 1) },
        last ? "К итогам →" : "Следующий документ →"));
      actions.querySelector("button").focus();
    }
  });
  show(h("section", { class: "screen" },
    axisBox,
    h("div", { class: "split" },
      sourceCard(s),
      h("div", { class: "panel" },
        h("p", { class: "kicker" }, `Слайд ${i + 1}`),
        h("h2", { class: "sl-title" }, s.title),
        h("p", { class: "context" }, s.context),
        q, actions
      )
    )
  ));
}

function sourcesDialog() {
  const items = [];
  DATA.slides.forEach((s, i) => {
    items.push(h("li", {}, h("b", {}, `${i + 1}. ${s.title}. `), s.sourceTitle + ". ",
      [s.link, s.link2].filter(Boolean).map((l, k) => [k ? " · " : "", h("a", { href: l.href, target: "_blank", rel: "noopener" }, l.text)])));
  });
  const dlg = h("dialog", { class: "src-dlg wide", "aria-label": "Источники" },
    h("h3", {}, "Источники"),
    h("p", { class: "muted" }, "В интерактиве приведены пересказы документов, а не дословные цитаты."),
    h("ol", { class: "src-list" }, items),
    h("p", { class: "muted" }, DATA.start.imgCaption + "."),
    h("div", { class: "actions" }, h("button", { class: "btn", type: "button", onclick: () => dlg.close() }, "Закрыть")));
  dlg.addEventListener("close", () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

function finalScreen() {
  header(-1);
  show(h("section", { class: "screen" },
    h("div", { class: "hero" },
      h("div", { class: "fin-top" },
        h("img", { src: DATA.final.img, alt: DATA.final.imgAlt }),
        h("h2", {}, DATA.final.heading)),
      h("ol", { class: "qualities" }, DATA.slides.map((s, i) =>
        h("li", { style: `animation-delay:${i * 90}ms` }, h("img", { src: s.icon, alt: "" }), h("b", {}, s.quality), h("span", {}, s.title)))),
      h("p", { class: "class-q" }, h("b", {}, "Вопрос: "), DATA.final.question),
      h("div", { class: "actions" },
        h("button", { class: "btn ghost", type: "button", onclick: sourcesDialog }, "К источникам"),
        restartButton(startScreen, "Начать заново"))
    )
  ));
}

document.getElementById("title").firstChild.textContent = DATA.title;
document.getElementById("subtitle").textContent = DATA.subtitle;
document.getElementById("restart").append(restartButton(startScreen));
startScreen();
