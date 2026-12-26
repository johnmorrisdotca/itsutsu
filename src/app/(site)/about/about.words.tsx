import type { Say } from "@/lib/i18n/messages.types";
import { FigureTable } from "@/components/about/FigureTable";

import { boardSizesFor } from "@/lib/gomoku/gomoku.constants";

import { ABOUT_CHAPTERS } from "./about.chapters";
import type { AboutSection } from "./about.constants";
import { Game, Inside, rich } from "./about.links";
import { GLOSSARY_READINGS } from "./about.names.constants";

/**
 * THE JAPANESE WORDS ON THIS SITE, READ ALOUD.
 *
 * Every heading here carries a Japanese name beside the English, and the page
 * never said how to say one or what it means. This is the glossary: the words
 * a reader actually meets on the site, where they meet them, and what they
 * mean at the table. Readings are given in the Hepburn romanisation go books
 * use, with long vowels marked.
 */

const M = ({ children }: { children: string }) => <span className="font-mincho text-base">{children}</span>;

const glossary = (say: Say) => (
  <FigureTable
    head={[say("about.words.head.word"), say("about.words.head.reading"), say("about.words.head.meaning"), say("about.words.head.where")]}
    rows={[
      [<M key="1">五つ</M>, GLOSSARY_READINGS[0], say("about.words.itsutsuMeaning"), say("about.words.itsutsuWhere")],
      [<M key="2">五目並べ</M>, GLOSSARY_READINGS[1], say("about.words.gomoku"), <Game key="g2" variant="freestyle">{say("about.words.gomokuGame")}</Game>],
      [<M key="3">連珠</M>, GLOSSARY_READINGS[2], say("about.words.renju"), <Game key="g3" variant="renju">{say("about.words.renjuGame")}</Game>],
      [<M key="4">囲碁</M>, GLOSSARY_READINGS[3], say("about.words.igo"), <Game key="g4" variant="go">{say("about.words.igoGame")}</Game>],
      [<M key="5">碁盤 · 碁石</M>, GLOSSARY_READINGS[4], say("about.words.goban"), say("about.words.gobanWhere")],
      [<M key="6">星 · 天元</M>, GLOSSARY_READINGS[5], say("about.words.hoshi"), say("about.words.hoshiWhere")],
      [<M key="7">先手 · 後手</M>, GLOSSARY_READINGS[6], say("about.words.sente"), say("about.words.senteWhere")],
      [<M key="8">定石</M>, GLOSSARY_READINGS[7], say("about.words.joseki"), say("about.words.josekiWhere")],
      [<M key="9">劫</M>, GLOSSARY_READINGS[8], say("about.words.ko"), say("about.words.koWhere")],
      [<M key="10">対局</M>, GLOSSARY_READINGS[9], say("about.words.taikyoku"), <Inside key="p10" href="/play">{say("about.words.taikyokuWhere")}</Inside>],
      [<M key="11">棋譜</M>, GLOSSARY_READINGS[10], say("about.words.kifu"), <Inside key="p11" href="/history">{say("about.words.kifuWhere")}</Inside>],
      [<M key="12">名局</M>, GLOSSARY_READINGS[11], say("about.words.meikyoku"), <Inside key="p12" href="/famous">{say("about.words.meikyokuWhere")}</Inside>],
      [<M key="13">番付</M>, GLOSSARY_READINGS[12], say("about.words.banzuke"), say("about.words.banzukeWhere")],
      [<M key="14">級 · 段 · 名人</M>, GLOSSARY_READINGS[13], say("about.words.kyu"), say("about.words.kyuWhere")],
      [<M key="15">間</M>, GLOSSARY_READINGS[14], say("about.words.ma"), say("about.words.maWhere")],
    ]}
    caption={say("about.words.caption")}
  />
);

export const wordsSection = (say: Say): AboutSection => ({
  id: "words",
  title: say("about.words.title"),
  chapter: ABOUT_CHAPTERS.japan,
  kanji: "用語",
  paragraphs: [
    rich(say, "about.words.a"),
    // The go boards on offer, read from the catalogue: "9×9, 13×13 and 19×19".
    rich(say, "about.words.b", { boards: say.list(boardSizesFor("go").map((size) => `${size}×${size}`)) }),
  ],
  figures: { 0: glossary(say) },
});
