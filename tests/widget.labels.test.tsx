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
