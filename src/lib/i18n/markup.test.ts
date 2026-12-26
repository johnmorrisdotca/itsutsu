import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { createTranslator, type RichTagsFunction } from "next-intl";

const renderers: Record<string, RichTagsFunction> = {
  em: (content) => createElement("em", null, content),
  game_reversi: (content) => createElement("a", { href: "/games/reversi" }, content),
  game_ninuki: (content) => createElement("a", { href: "/games/ninuki" }, content),
};

const html = (text: string, parts: Record<string, string> = {}) =>
  renderToStaticMarkup(createElement(Fragment, null, createTranslator({ locale: "en", messages: { text } }).rich("text", { ...renderers, ...parts })));

describe("markup", () => {
  it("turns a tag into the node its renderer makes, with its argument", () => {
    expect(html("Play <game_reversi>Othello</game_reversi> now")).toBe('Play <a href="/games/reversi">Othello</a> now');
  });

  it("nests, and fills a {name} between the tags", () => {
    expect(html("<game_ninuki><em>Pente</em></game_ninuki> in {year}", { year: "1977" })).toBe('<a href="/games/ninuki"><em>Pente</em></a> in 1977');
  });

  it("keeps a literal tag when it is quoted in ICU", () => {
    expect(html("a '<jp>'五'</jp>' b")).toBe("a &lt;jp&gt;五&lt;/jp&gt; b");
  });

  it("leaves text with no tags exactly as it was", () => {
    expect(html("Nothing to see.")).toBe("Nothing to see.");
  });
});
