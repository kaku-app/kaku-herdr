// kaku-leader: overlay Which-Key artesanal abierto con Alt+Space.
// 4 columnas balanceadas (7 | 6 | 6 | 7), keycaps físicos con color semántico
// del tema activo, estado vivo de agentes en header y footer interactivo
// con Tabs 1..9 + Spaces [ ].

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, checking, closeOverlay, props, run, spaces, theme } from "herdr";

function alpha(color, share) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(color ?? "");
  if (!m) return color;
  const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  const own = hex.length === 8 ? parseInt(hex.slice(6), 16) : 255;
  return `#${hex.slice(0, 6)}${Math.round((own * parseInt(share, 16)) / 255)
    .toString(16)
    .padStart(2, "0")}`;
}

const GROUPS = [
  {
    id: "nav",
    title: "NAVEGACIÓN",
    tone: (t) => t.accent ?? "#7aa2f7",
    items: [
      { key: "k", label: "Pilot", go: () => run("mod.open", { name: "pilot" }) },
      { key: "p", label: "Picker", go: () => run("mod.open", { name: "t3-picker" }) },
      { key: "/", label: "Paleta comandos", go: () => run("app.palette") },
      { key: "f", label: "Filtrar Inbox", go: () => run("t3-tabs.filter") },
      { key: "h", label: "Ir a Home", go: () => run("t3-tabs.home") },
      { key: "l", label: "Enfocar sidebar", go: () => run("t3-tabs.sidebar") },
      { key: ".", label: "Siguiente idle", dot: "idle", go: () => run("t3-tabs.idle-next") },
    ],
  },
  {
    id: "panels",
    title: "PANELES",
    tone: (t) => t.working ?? t.ansi6 ?? "#56b6c2",
    items: [
      { key: "b", label: "Toggle sidebar", go: () => run("t3-tabs.toggle-sidebar") },
      { key: "o", label: "Panel derecho", go: () => run("t3-tabs.panel") },
      { key: "e", label: "Archivos (Files)", go: () => run("t3-tabs.files") },
      { key: "g", label: "Git Review", go: () => run("t3-tabs.review") },
      { key: "d", label: "Detalles", go: () => run("t3-tabs.details") },
      { key: "t", label: "Menú superficie", go: () => run("t3-chrome.surface-menu") },
    ],
  },
  {
    id: "inbox",
    title: "INBOX & APP",
    tone: (t) => t.blocked ?? t.ansi3 ?? "#e5c07b",
    items: [
      { key: "s", label: "Settle (archivar)", go: () => run("t3-tabs.settle") },
      { key: "z", label: "Undo (deshacer)", go: () => run("t3-tabs.undo") },
      { key: "r", label: "Clean up", go: () => run("t3-tabs.cleanup") },
      { key: ",", label: "Ajustes Inbox", go: () => run("t3-tabs.settings") },
      { key: "a", label: "Ajustes Herdr", go: () => run("app.settings") },
      { key: "?", label: "Todos los atajos", go: () => run("app.help") },
    ],
  },
  {
    id: "panes",
    title: "PANES & TABS",
    tone: (t) => t.done ?? t.ansi2 ?? "#98c379",
    items: [
      { key: "v", aliases: ["|"], label: "Split derecha", go: () => run("pane.split", { direction: "right" }) },
      { key: "-", label: "Split abajo", go: () => run("pane.split", { direction: "down" }) },
      { key: "m", label: "Maximizar pane", go: () => run("pane.zoom") },
      { key: "x", label: "Cerrar pane", go: () => run("t3-tabs.close-pane") },
      { key: "c", label: "Nuevo tab", go: () => run("t3-tabs.new") },
      { key: "q", label: "Cerrar tab", go: () => run("t3-tabs.close-tab") },
      { key: "n", label: "Nuevo espacio", go: () => run("space.new") },
    ],
  },
];

const SPACE_NAV = [
  { key: "[", label: "Space anterior", go: () => run("t3-tabs.space-prev") },
  { key: "]", label: "Space siguiente", go: () => run("t3-tabs.space-next") },
];

const BY_KEY = new Map();
for (const group of GROUPS) {
  for (const item of group.items) {
    BY_KEY.set(item.key, item);
    for (const alias of item.aliases ?? []) BY_KEY.set(alias, item);
  }
}
for (const item of SPACE_NAV) BY_KEY.set(item.key, item);
for (let i = 1; i <= 9; i++) {
  BY_KEY.set(String(i), {
    key: String(i),
    label: `Tab ${i}`,
    go: () => run(`t3-tabs.tab:${i}`),
  });
}

function liveSummary() {
  if (checking()) return { blocked: 0, working: 0, done: 0, tabCount: 0, activeTab: 0 };
  const list = agents() ?? [];
  let blocked = 0, working = 0, done = 0;
  for (const a of list) {
    if (a.status === "blocked") blocked++;
    else if (a.status === "working") working++;
    else if (a.status === "done") done++;
  }
  const activeSpace = (spaces() ?? []).find((s) => s.active);
  const tabs = activeSpace?.tabs ?? [];
  const activeIdx = tabs.findIndex((tb) => tb.active);
  return {
    blocked,
    working,
    done,
    tabCount: tabs.length,
    activeTab: activeIdx >= 0 ? activeIdx + 1 : 0,
  };
}

function statusPill(label, color, bg) {
  return h_flex()
    .items_center()
    .gap(5)
    .px(7)
    .h(20)
    .rounded_full()
    .bg(bg)
    .border_1()
    .border_color(alpha(color, "44"))
    .child(div().w(6).h(6).rounded_full().bg(color))
    .child(div().text_size(11).font_medium().text_color(color).child(label));
}

export default class KakuLeader extends View {
  init(_props, cx) {
    this.focus = cx.focus_handle();
    this.hoveredKey = null;
    this.focus.focus();
  }

  close() {
    closeOverlay(props().overlay);
  }

  trigger(item) {
    this.close();
    item.go();
  }

  handleKey(e, cx) {
    const mods = e.modifiers ?? {};
    if (e.key === "escape" || (mods.alt && e.key === "space")) {
      cx.stop_propagation();
      this.close();
      return;
    }
    if (mods.control || mods.alt || mods.platform) return;
    const ch = e.key_char && e.key_char.length === 1 ? e.key_char : null;
    const item =
      (ch && BY_KEY.get(ch)) ||
      (mods.shift && e.key === "/" ? BY_KEY.get("?") : null) ||
      BY_KEY.get(e.key) ||
      (ch ? BY_KEY.get(ch.toLowerCase()) : null);
    if (!item) return;
    cx.stop_propagation();
    this.trigger(item);
  }

  renderKeycap(label, tone, active, solidFg) {
    const isPunct = label === "." || label === ",";
    return div()
      .flex()
      .items_center()
      .justify_center()
      .w(23)
      .h(21)
      .flex_none()
      .rounded(5)
      .bg(active ? tone : alpha(tone, "22"))
      .border_1()
      .border_color(active ? tone : alpha(tone, "62"))
      .text_size(isPunct ? 14 : 11)
      .when(isPunct, (el) => el.pb(4))
      .font_bold()
      .text_color(active ? solidFg : tone)
      .child(label);
  }

  renderRow(item, tone, t, live) {
    const isHot = this.hoveredKey === item.key;
    const fg = t.foreground ?? "#e6e8ee";
    const hoverBg = t.hover ?? alpha(fg, "12");
    const solidFg = t.solid_foreground ?? t.background ?? "#101218";
    const hasIdle = item.dot === "idle" && (live.blocked > 0 || live.done > 0);
    const dotColor = live.blocked > 0 ? (t.blocked ?? "#e5c07b") : (t.done ?? "#98c379");

    return h_flex()
      .w_full()
      .h(27)
      .px(6)
      .gap(8)
      .items_center()
      .rounded(6)
      .cursor_pointer()
      .when(isHot, (el) => el.bg(hoverBg))
      .on_hover((over, cx) => {
        const next = over ? item.key : (this.hoveredKey === item.key ? null : this.hoveredKey);
        if (next !== this.hoveredKey) {
          this.hoveredKey = next;
          cx.notify();
        }
      })
      .on_mouse_down("left", (_e, cx) => {
        cx.stop_propagation();
        this.trigger(item);
      })
      .child(this.renderKeycap(item.key, tone, isHot, solidFg))
      .child(
        div()
          .flex_1()
          .text_size(12)
          .when(isHot, (el) => el.font_medium().text_color(fg))
          .when(!isHot, (el) => el.text_color(alpha(fg, "d8")))
          .child(item.label)
      )
      .when(hasIdle, (el) =>
        el.child(div().w(6).h(6).rounded_full().bg(dotColor))
      );
  }

  renderFooterChip(key, label, active, exists, tone, t) {
    const fg = t.foreground ?? "#e6e8ee";
    const border = t.border ?? "#2c313c";
    const solidFg = t.solid_foreground ?? t.background ?? "#101218";
    const isHot = this.hoveredKey === key;

    return div()
      .flex()
      .items_center()
      .justify_center()
      .w(20)
      .h(20)
      .rounded(5)
      .cursor_pointer()
      .when(!exists && !isHot, (el) => el.opacity(0.35))
      .bg(
        isHot
          ? tone
          : active
            ? alpha(tone, "2e")
            : alpha(fg, "0a")
      )
      .border_1()
      .border_color(
        isHot || active ? alpha(tone, "99") : alpha(border, "77")
      )
      .text_size(11)
      .font_bold()
      .text_color(isHot ? solidFg : active ? tone : fg)
      .on_hover((over, cx) => {
        const next = over ? key : (this.hoveredKey === key ? null : this.hoveredKey);
        if (next !== this.hoveredKey) {
          this.hoveredKey = next;
          cx.notify();
        }
      })
      .on_mouse_down("left", (_e, cx) => {
        cx.stop_propagation();
        this.trigger(BY_KEY.get(key));
      })
      .child(label);
  }

  render(_cx) {
    const t = theme();
    const live = liveSummary();
    const bg = t.popover ?? t.background ?? "#14161b";
    const headerBg = alpha(t.raised ?? t.chrome ?? bg, "96");
    const footerBg = alpha(t.raised ?? t.chrome ?? bg, "6e");
    const border = t.border ?? "#2c313c";
    const rule = alpha(border, "88");
    const fg = t.foreground ?? "#e6e8ee";
    const muted = t.muted ?? "#8b92a5";
    const dim = t.dim ?? alpha(muted, "b8");
    const accent = t.accent ?? "#7aa2f7";
    const spaceTone = t.done ?? t.ansi2 ?? "#98c379";

    const pills = [];
    if (live.blocked > 0) {
      const c = t.blocked ?? "#e06c75";
      pills.push(statusPill(`${live.blocked} esperando`, c, alpha(c, "22")));
    }
    if (live.working > 0) {
      const c = t.working ?? "#e5c07b";
      const lbl = live.working === 1 ? "1 activo" : `${live.working} activos`;
      pills.push(statusPill(lbl, c, alpha(c, "20")));
    }
    if (live.done > 0) {
      const c = t.done ?? "#56b6c2";
      const lbl = live.done === 1 ? "1 listo" : `${live.done} listos`;
      pills.push(statusPill(lbl, c, alpha(c, "20")));
    }

    return v_flex()
      .w_full()
      .h_full()
      .bg(bg)
      .border_1()
      .border_color(alpha(border, "d8"))
      .rounded_xl()
      .shadow_2xl()
      .overflow_hidden()
      .track_focus(this.focus)
      .key_context("KakuLeader")
      .on_key_down((e, cx) => this.handleKey(e, cx))
      // Header editorial
      .child(
        h_flex()
          .w_full()
          .h(38)
          .px(14)
          .justify_between()
          .items_center()
          .bg(headerBg)
          .border_b_1()
          .border_color(rule)
          .child(
            h_flex()
              .items_center()
              .gap(8)
              .child(
                div()
                  .flex()
                  .items_center()
                  .justify_center()
                  .w(21)
                  .h(21)
                  .rounded(6)
                  .bg(alpha(accent, "24"))
                  .border_1()
                  .border_color(alpha(accent, "66"))
                  .text_size(12)
                  .font_bold()
                  .text_color(accent)
                  .child("革")
              )
              .child(
                div()
                  .text_size(12)
                  .font_semibold()
                  .text_color(fg)
                  .child("kaku-leader")
              )
              .child(
                div()
                  .px(7)
                  .py(2)
                  .rounded_full()
                  .bg(alpha(fg, "0d"))
                  .border_1()
                  .border_color(rule)
                  .text_size(10)
                  .font_medium()
                  .text_color(muted)
                  .child("Alt+Space")
              )
          )
          .child(
            h_flex()
              .items_center()
              .gap(8)
              .children(pills)
              .child(
                h_flex()
                  .items_center()
                  .gap(5)
                  .child(
                    div()
                      .px(5)
                      .py(1)
                      .rounded(4)
                      .bg(alpha(fg, "0c"))
                      .border_1()
                      .border_color(rule)
                      .text_size(10)
                      .font_medium()
                      .text_color(muted)
                      .child("Esc")
                  )
                  .child(div().text_size(11).text_color(dim).child("cerrar"))
              )
          )
      )
      // 4 columnas verticales balanceadas (7 | 6 | 6 | 7) con divisores sutiles
      .child(
        h_flex()
          .w_full()
          .flex_1()
          .px(10)
          .py(12)
          .items_stretch()
          .children(
            GROUPS.map((group, idx) => {
              const tone = group.tone(t);
              const isLast = idx === GROUPS.length - 1;
              return v_flex()
                .flex_1()
                .px(8)
                .gap(3)
                .when(!isLast, (el) => el.border_r_1().border_color(alpha(border, "55")))
                .child(
                  h_flex()
                    .items_center()
                    .gap(6)
                    .px(6)
                    .pb(4)
                    .child(div().w(6).h(6).rounded_full().bg(tone))
                    .child(
                      div()
                        .text_size(10)
                        .font_semibold()
                        .text_color(muted)
                        .child(group.title)
                    )
                )
                .children(group.items.map((item) => this.renderRow(item, tone, t, live)));
            })
          )
      )
      // Footer compacto: Tabs 1..9 + Spaces [ ] + atajos directos
      .child(
        h_flex()
          .w_full()
          .h(34)
          .px(14)
          .justify_between()
          .items_center()
          .bg(footerBg)
          .border_t_1()
          .border_color(rule)
          .child(
            h_flex()
              .items_center()
              .gap(5)
              .child(div().text_size(11).font_medium().text_color(muted).pr(3).child("Tabs"))
              .children(
                Array.from({ length: 9 }, (_, i) => {
                  const n = i + 1;
                  const key = String(n);
                  return this.renderFooterChip(
                    key,
                    key,
                    n === live.activeTab,
                    n <= live.tabCount,
                    accent,
                    t
                  );
                })
              )
              .child(div().w(1).h(14).mx(6).bg(alpha(border, "88")))
              .child(div().text_size(11).font_medium().text_color(muted).pr(2).child("Spaces"))
              .child(this.renderFooterChip("[", "[", false, true, spaceTone, t))
              .child(this.renderFooterChip("]", "]", false, true, spaceTone, t))
          )
          .child(
            div()
              .text_size(11)
              .text_color(alpha(fg, "82"))
              .child("Alt+H/J/K/L panes · Ctrl+1..9 spaces · F2 renombrar")
          )
      );
  }
}
