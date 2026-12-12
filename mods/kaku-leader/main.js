// kaku-leader: overlay Which-Key abierto con Alt+Space.
// Una sola tecla ejecuta cualquier acción de Herdr App / Inbox / Pilot / Mentions / Chats
// sin colisiones con Niri (Mod/Super), sin pisar la terminal y sin acordes de 4 teclas.

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { closeOverlay, props, run, theme } from "herdr";

const GROUPS = [
  {
    title: "Navegación",
    items: [
      { key: "k", label: "Pilot", go: () => run("mod.open", { name: "pilot" }) },
      { key: "p", label: "Picker", go: () => run("mod.open", { name: "t3-picker" }) },
      { key: "f", label: "Filter", go: () => run("t3-tabs.filter") },
      { key: "h", label: "Home", go: () => run("t3-tabs.home") },
      { key: "l", label: "Sidebar", go: () => run("t3-tabs.sidebar") },
      { key: ".", label: "Idle next", go: () => run("t3-tabs.idle-next") },
    ],
  },
  {
    title: "Paneles",
    items: [
      { key: "b", label: "Toggle side", go: () => run("t3-tabs.toggle-sidebar") },
      { key: "o", label: "Panel der.", go: () => run("t3-tabs.panel") },
      { key: "e", label: "Files", go: () => run("t3-tabs.files") },
      { key: "g", label: "Review", go: () => run("t3-tabs.review") },
      { key: "d", label: "Details", go: () => run("t3-tabs.details") },
      { key: "t", label: "Superficie", go: () => run("t3-chrome.surface-menu") },
    ],
  },
  {
    title: "Inbox",
    items: [
      { key: "s", label: "Settle", go: () => run("t3-tabs.settle") },
      { key: "z", label: "Undo", go: () => run("t3-tabs.undo") },
      { key: "r", label: "Clean up", go: () => run("t3-tabs.cleanup") },
      { key: ",", label: "Settings", go: () => run("t3-tabs.settings") },
    ],
  },
  {
    title: "Tabs & Spaces",
    items: [
      { key: "c", label: "New tab", go: () => run("t3-tabs.new") },
      { key: "n", label: "New space", go: () => run("space.new") },
      { key: "x", label: "Close pane", go: () => run("t3-tabs.close-pane") },
      { key: "q", label: "Close tab", go: () => run("t3-tabs.close-tab") },
      { key: "[", label: "Space prev", go: () => run("t3-tabs.space-prev") },
      { key: "]", label: "Space next", go: () => run("t3-tabs.space-next") },
    ],
  },
];

const BY_KEY = new Map();
for (const group of GROUPS) {
  for (const item of group.items) BY_KEY.set(item.key, item);
}
for (let i = 1; i <= 9; i++) {
  BY_KEY.set(String(i), {
    key: String(i),
    label: `Tab ${i}`,
    go: () => run(`t3-tabs.tab:${i}`),
  });
}

export default class KakuLeader extends View {
  init(_props, cx) {
    this.focus = cx.focus_handle();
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
    const item = BY_KEY.get(e.key);
    if (!item) return;
    cx.stop_propagation();
    this.trigger(item);
  }

  render(_cx) {
    const t = theme();
    const bg = t.popover ?? t.surface ?? t.background ?? "#14161b";
    const border = t.border ?? "#2c313c";
    const fg = t.foreground ?? "#e6e8ee";
    const muted = t.muted_foreground ?? t.muted ?? "#8b92a5";
    const accent = t.accent ?? "#7aa2f7";
    const badgeBg = t.surface ?? t.background ?? "#1d2028";

    return v_flex()
      .w_full()
      .h_full()
      .bg(bg)
      .border_1()
      .border_color(border)
      .rounded_lg()
      .px_3()
      .py_2()
      .gap_1()
      .track_focus(this.focus)
      .key_context("KakuLeader")
      .on_key_down((e, cx) => this.handleKey(e, cx))
      .child(
        h_flex()
          .justify_between()
          .items_center()
          .child(
            div()
              .text_xs()
              .font_semibold()
              .text_color(accent)
              .child("革 kaku-leader · Alt+Space")
          )
          .child(
            div()
              .text_xs()
              .text_color(muted)
              .child("1..9 Tabs · Esc cancelar")
          )
      )
      .child(
        h_flex()
          .w_full()
          .gap_3()
          .items_start()
          .children(
            GROUPS.map((group) =>
              v_flex()
                .flex_1()
                .gap_1()
                .child(
                  div()
                    .text_xs()
                    .font_medium()
                    .text_color(muted)
                    .child(group.title)
                )
                .child(
                  h_flex()
                    .flex_wrap()
                    .gap_1()
                    .children(
                      group.items.map((item) =>
                        h_flex()
                          .items_center()
                          .gap_1()
                          .px_1()
                          .rounded_sm()
                          .bg(badgeBg)
                          .border_1()
                          .border_color(border)
                          .cursor_pointer()
                          .on_mouse_down("left", (_e, cx) => {
                            cx.stop_propagation();
                            this.trigger(item);
                          })
                          .child(
                            div()
                              .text_xs()
                              .font_bold()
                              .text_color(accent)
                              .child(item.key)
                          )
                          .child(
                            div()
                              .text_xs()
                              .text_color(fg)
                              .child(item.label)
                          )
                      )
                    )
                )
            )
          )
      );
  }
}
