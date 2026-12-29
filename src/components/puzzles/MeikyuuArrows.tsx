"use client";

import { arrowsLeft, restartArrows, tapArrow, undoArrow, unlockArrows, type ArrowGame } from "@johnmorrisdotca/meikyuu";
import { useEffect, useRef, useState } from "react";

import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import { BUTTON_BASE, BUTTON_QUIET, BUTTON_STRONG, TAP_HEIGHT } from "@/components/ui/ui.constants";
import { arrowAnswer, arrowProgress, arrowPuzzle, restoreArrows } from "@/lib/puzzles/meikyuu/arrows";
import { loadMeikyuuPackage, MEIKYUU_LOOK } from "@/lib/puzzles/meikyuu/browser";
import type { StoneLimit } from "@/lib/puzzles/meikyuu/stones";

import { packageLanguage } from "./mazeWords";
import { MeikyuuBoard, type MeikyuuHandle, type MeikyuuReading } from "./MeikyuuBoard";
import { MeikyuuColours } from "./MeikyuuColours";
import { MeikyuuFrame } from "./MeikyuuFrame";
import { MeikyuuSlot } from "./MeikyuuStand";
import { MeikyuuStill } from "./MeikyuuStill";

const controls = `${BUTTON_BASE} ${TAP_HEIGHT} px-3 py-1 text-sm`;
const button = `${controls} ${BUTTON_QUIET}`;
const selected = `${controls} ${BUTTON_STRONG}`;

function ArrowBoard({ game, live, tap }: { game: ArrowGame; live: boolean; tap: (id: number) => void }) {
  const say = usePageTranslations();
  const host = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    let active = true;
    void loadMeikyuuPackage().then(({ draw }) => {
      const element = host.current;
      if (!active || element === null) return;
      const focused = element.contains(document.activeElement);
      element.innerHTML = draw.drawArrows(game.board, { board: MEIKYUU_LOOK, present: game.present, unlocked: game.unlocked, standalone: true, language: packageLanguage(say.locale) });
      if (!live) return;
      element.querySelector("svg")?.setAttribute("role", "group");
      const arrows = element.querySelectorAll<SVGGElement>(".mk-arrow:not([data-gone])");
      arrows.forEach((arrow) => {
        arrow.setAttribute("tabindex", "0");
        arrow.setAttribute("role", "button");
        arrow.setAttribute("aria-label", say("pmaze.meikyuu.arrow", { number: String(Number(arrow.dataset.id) + 1) }));
      });
      if (focused) arrows[0]?.focus();
    });
    return () => { active = false; };
  }, [game, live, say]);

  function press(target: EventTarget) {
    if (!live || !(target instanceof Element)) return;
    const arrow = target.closest<SVGGElement>(".mk-arrow:not([data-gone])");
    if (arrow !== null) tap(Number(arrow.dataset.id));
  }

  return (
    <>
      <MeikyuuSlot stand="square">
        <MeikyuuFrame size={9}>
          <div className="h-full w-full overflow-auto bg-[var(--mkl-paper,#fbf8f1)]">
            <div
              ref={host}
              data-testid="meikyuu-arrows"
              style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
              className="[&_svg]:!h-full [&_svg]:!w-full [&_svg]:!touch-auto"
              onClick={(event) => press(event.target)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                press(event.target);
              }}
            />
          </div>
        </MeikyuuFrame>
      </MeikyuuSlot>
      <div className="flex gap-1.5">
        <button type="button" className={button} disabled={zoom === 1} onClick={() => setZoom(zoom - 1)} aria-label={say("pmaze.zoomOut")}>−</button>
        <button type="button" className={button} disabled={zoom === 4} onClick={() => setZoom(zoom + 1)} aria-label={say("pmaze.zoomIn")}>+</button>
        <button type="button" className={button} onClick={() => setZoom(1)}>{say("puzzle.press.fit")}</button>
      </div>
    </>
  );
}

export function MeikyuuArrows({ code, progress, live, stones, onChange }: {
  code: string;
  progress: string;
  live: boolean;
  stones: StoneLimit;
  onChange: (run: string, answer: string | null, started: boolean) => void;
}) {
  const say = usePageTranslations();
  const [initial] = useState(() => restoreArrows(code, progress) ?? { ...arrowPuzzle(code)!, run: "" });
  const [game, setGame] = useState(initial.game);
  const [run, setRun] = useState(initial.run);
  const [maze, setMaze] = useState(false);
  const [reading, setReading] = useState<MeikyuuReading | null>(null);
  const handle = useRef<MeikyuuHandle>(null);
  const mixed = initial.mazeCode !== null;
  const lost = game.status === "lost";

  function update(next: ArrowGame, path: string, started: boolean) {
    setGame(next);
    setRun(path);
    const won = next.status === "cleared" && next.unlocked;
    onChange(arrowProgress(next, path), won ? arrowAnswer(next, path) : null, started);
  }

  function drawLine(next: MeikyuuReading) {
    setReading(next);
    if (next.run === null || game.unlocked) return;
    update(next.solved ? unlockArrows(game) : game, next.run, next.cells >= 2);
    if (next.solved) setMaze(false);
  }

  function tap(id: number) {
    const result = tapArrow(game, id);
    if (result.game !== game) update(result.game, run, true);
  }

  return (
    <div className="flex flex-col gap-2">
      {mixed ? (
        <div className="flex gap-1.5">
          <button type="button" className={maze ? button : selected} aria-pressed={!maze} onClick={() => setMaze(false)}>{say("puzzle.size.arrows")}</button>
          <button type="button" className={maze ? selected : button} aria-pressed={maze} onClick={() => setMaze(true)} data-testid="meikyuu-unlock">{say("pmaze.meikyuu.maze")}</button>
        </div>
      ) : null}
      {maze && initial.mazeCode !== null ? (
        game.unlocked ? <MeikyuuStill code={initial.mazeCode} solved /> : (
          <MeikyuuBoard code={initial.mazeCode} tall={false} way={run} locked={!live || lost} stones={stones} onChange={drawLine} handle={handle} />
        )
      ) : <ArrowBoard game={game} live={live && !lost} tap={tap} />}
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={button} disabled={!live || lost || (maze ? game.unlocked || !reading?.undoable : game.taken.length === 0)} onClick={() => maze ? handle.current?.undo() : update(undoArrow(game), run, false)}>
          {say("puzzle.press.undo")}
        </button>
        <button type="button" className={button} disabled={!live} onClick={() => {
          if (maze && !game.unlocked && !lost) handle.current?.restart();
          else {
            setMaze(false);
            update(restartArrows(game), run, false);
          }
        }}>
          {say("puzzle.press.restart")}
        </button>
        <MeikyuuColours />
      </div>
      <p className="text-sm text-muted" role="status" data-testid="meikyuu-arrow-status" data-hearts={game.hearts} data-left={arrowsLeft(game)} data-unlocked={game.unlocked}>
        {say("pmaze.meikyuu.remaining", { count: String(arrowsLeft(game)), hearts: String(game.hearts) })}{" "}
        {lost ? say("pmaze.meikyuu.lost") : say("pmaze.meikyuu.arrowHow")}
        {!lost && mixed && !game.unlocked ? ` ${say("pmaze.meikyuu.mixedHow")}` : null}
      </p>
    </div>
  );
}
