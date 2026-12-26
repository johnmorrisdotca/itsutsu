"use client";

import { readClock } from "@/lib/clock/clock";
import { CLOCK_URGENT_MS } from "@/lib/clock/clock.constants";
import { seatToPlay } from "@/lib/gomoku/engine";
import { GAME_STATUS, SEATS, STONE_DISPLAY } from "@/lib/gomoku/gomoku.constants";
import { seatName } from "@/lib/gomoku/seatWords";
import { usePageTranslations } from "@/components/i18n/LocaleProvider";
import type { Seat } from "@/lib/gomoku/gomoku.types";
import { SectionTitle } from "@/components/ui/Controls";
import { gameCopy } from "./game.constants";
import type { GameSession } from "./game.types";
import { PLAY_SURFACE } from "@/components/ui/ui.constants";

/**
 * Both clocks, side by side.
 *
 * The seat on move is the one highlighted, and a clock inside its last few
 * seconds turns urgent — which is the only warning a player in byoyomi gets
 * before the flag falls.
 */
export function GameClock({ session }: { session: GameSession }) {
  const GAME_COPY = gameCopy(usePageTranslations());
  const active = seatToPlay(session.state);
  const running = session.state.status === GAME_STATUS.playing;

  return (
    <section className={`${PLAY_SURFACE} flex flex-col gap-3`}>
      <SectionTitle kanji={GAME_COPY.clock.kanji}>
        {GAME_COPY.clock.label}
      </SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {Object.values(SEATS).map((seat) => (
          <ClockFace
            key={seat}
            session={session}
            seat={seat}
            active={running && seat === active}
          />
        ))}
      </div>
    </section>
  );
}

function ClockFace({
  session,
  seat,
  active,
}: {
  session: GameSession;
  seat: Seat;
  active: boolean;
}) {
  const say = usePageTranslations();
  const GAME_COPY = gameCopy(say);
  const clock = session.clocks[seat];
  const { time, byoyomi, periodsLeft } = readClock(clock);
  const stone = session.state.seats.black === seat ? "black" : "white";
  const name = session.names[seat].trim() || seatName(say, seat);

  const urgent =
    !clock.flagged &&
    (byoyomi ? clock.periodMs : clock.mainMs) <= CLOCK_URGENT_MS;

  return (
    <div
      className={`flex flex-col gap-1 rounded-xl border px-3 py-2 transition-colors ${
        clock.flagged
          ? "border-shu bg-shu-soft"
          : active
            ? "border-ink bg-ivory/80"
            : "border-rule"
      }`}
      data-testid={`clock-${seat}`}
      data-active={active}
    >
      <span className="flex items-center gap-1.5 text-xs text-muted">
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${
            stone === "black"
              ? "bg-ink"
              : "border border-rule-strong bg-ivory"
          }`}
        />
        <span className="truncate">{name}</span>
        {say.pairsWithKanji ? <span className="font-mincho">{STONE_DISPLAY[stone].kanji}</span> : null}
      </span>

      <span
        className={`font-mono text-2xl leading-none tabular-nums ${
          clock.flagged
            ? "text-shu"
            : urgent
              ? "text-ochre"
              : ""
        }`}
      >
        {clock.flagged ? "0.0" : time}
      </span>

      {byoyomi && !clock.flagged ? (
        <span className="text-[0.65rem] text-muted">
          {say.pairsWithKanji ? GAME_COPY.byoyomi.kanji : GAME_COPY.byoyomi.label} × {periodsLeft}
        </span>
      ) : null}
      {clock.flagged ? (
        <span className="text-[0.65rem] font-semibold text-shu">
          {GAME_COPY.outOfTime}
        </span>
      ) : null}
    </div>
  );
}
