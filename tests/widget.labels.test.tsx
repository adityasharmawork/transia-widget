import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { TransiaWidget } from "../src/TransiaWidget";
import { widgetLabels } from "../src/labels";

// Audit cycle 4 (C4-6): the switcher's screen-reader labels were English in
// every language ("Switch language" read to an Arabic or Japanese user).

beforeEach(() => cleanup());
const show = (currentLocale: string, extra: Record<string, unknown> = {}) =>
  render(<TransiaWidget locales={["en", "es", "ar", "ja", "zh-Hant"]} currentLocale={currentLocale} onLocaleChange={vi.fn()} {...extra} />);

describe("widget labels follow the active language", () => {
  it("English stays as before", () => {
    show("en");
    expect(screen.getByRole("button", { name: "Switch language (current: English)" })).toBeTruthy();
  });

  it("Spanish trigger and listbox", async () => {
    show("es");
    const trigger = screen.getByRole("button", { name: "Cambiar idioma (actual: Español)" });
    await userEvent.setup().click(trigger);
    expect(screen.getByRole("listbox", { name: "Seleccionar idioma" })).toBeTruthy();
  });

  it("Arabic, Japanese and Traditional Chinese", () => {
    expect(widgetLabels("ar").switchLanguage).toBe("تغيير اللغة");
    expect(widgetLabels("ja").selectLanguage).toBe("言語を選択");
    expect(widgetLabels("zh-Hant").switchLanguage).toBe("切換語言");
    expect(widgetLabels("zh-TW").switchLanguage).toBe("切換語言");
    expect(widgetLabels("zh-Hans").switchLanguage).toBe("切换语言");
  });

  it("an unknown language falls back to English", () => {
    expect(widgetLabels("sw").switchLanguage).toBe("Switch language");
    expect(widgetLabels("not a tag").selectLanguage).toBe("Select language");
  });

  it("the app can override any label", () => {
    show("es", { labels: { switchLanguage: "Idioma del sitio" } });
    expect(screen.getByRole("button", { name: "Idioma del sitio (actual: Español)" })).toBeTruthy();
  });
});

describe("cycle-4 review — voice, fallback name, old browsers, wording", () => {
  it("the trigger and the list carry lang (screen readers pick the right voice); each option its own", async () => {
    show("es");
    const trigger = screen.getAllByRole("button").find((b) => b.getAttribute("aria-haspopup") === "listbox")!;
    expect(trigger.getAttribute("lang")).toBe("es");
    await userEvent.setup().click(trigger);
    expect(screen.getByRole("listbox").getAttribute("lang")).toBe("es");
    const ar = screen.getAllByRole("option").find((o) => o.getAttribute("lang") === "ar" || o.querySelector('[lang="ar"]'));
    expect(ar).toBeTruthy();
  });

  it("when the labels fall back to English, the current language is named in English too", () => {
    render(<TransiaWidget locales={["en", "sw"]} currentLocale="sw" onLocaleChange={vi.fn()} />);
    const trigger = screen.getAllByRole("button").find((b) => b.getAttribute("aria-haspopup") === "listbox")!;
    expect(trigger.getAttribute("aria-label")).toMatch(/^Switch language \(current: /);
    expect(trigger.getAttribute("aria-label")).not.toMatch(/Kiswahili/);
  });

  it("works without Intl.Locale (older Safari): base language + zh Traditional by region", () => {
    const original = Intl.Locale;
    // @ts-expect-error simulate an old engine
    delete (Intl as any).Locale;
    try {
      expect(widgetLabels("es-MX").switchLanguage).toBe("Cambiar idioma");
      expect(widgetLabels("zh-TW").switchLanguage).toBe("切換語言");
      expect(widgetLabels("zh-CN").switchLanguage).toBe("切换语言");
    } finally {
      (Intl as any).Locale = original;
    }
  });

  it("reviewed wording", () => {
    expect(widgetLabels("ar").selectLanguage).toBe("اختيار اللغة");
    expect(widgetLabels("tr")).toMatchObject({ switchLanguage: "Dili değiştirin", current: "mevcut" });
    expect(widgetLabels("nl").current).toBe("huidige");
    expect(widgetLabels("ro").current).toBe("actuală");
    expect(widgetLabels("nn")).toMatchObject({ switchLanguage: "Byt språk", current: "noverande", selectLanguage: "Vel språk" });
    expect(widgetLabels("ja").switchLanguage).toBe("言語の切り替え");
  });
});
