"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStoredState } from "../shared/use-stored-state";
import { randomCup, recordGuess, swapCups } from "./game";
import { animateSwap } from "./animation";

type Round = { choice: number; ball: number; correct: boolean };
type Score = { played: number; wins: number; history: Round[] };
type Phase = "idle" | "reveal" | "cover" | "shuffle" | "choose" | "win" | "lose";
const emptyScore: Score = { played: 0, wins: 0, history: [] };
const cups = [0, 1, 2];

export function ShellGame() {
  const [score, setScore, ready] = useStoredState("career-code:shellgame:v1", emptyScore);
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(1);
  const [{ order, pair }, setBoard] = useState<{ order: number[]; pair: number[] | null }>({ order: cups, pair: null });
  const [ballCup, setBallCup] = useState(0);
  const [pickedCup, setPickedCup] = useState<number | null>(null);
  const [completedSwaps, setCompletedSwaps] = useState(0);
  const [notice, setNotice] = useState("");
  const buttons = useRef<HTMLButtonElement[]>([]);
  const swaps = 3 + level * 2;
  const speed = Math.max(280, 640 - level * 35);

  useLayoutEffect(() => {
    if (phase === "shuffle") return;
    buttons.current.forEach((element, cup) => {
      element.style.transform = `translateX(${order.indexOf(cup) * 100}%)`;
      element.style.zIndex = "";
    });
  }, [order, phase]);

  useEffect(() => {
    if (!["reveal", "cover", "shuffle"].includes(phase)) return;
    const resize = () => {
      setPhase("idle");
      setBoard({ order: cups, pair: null });
      setCompletedSwaps(0);
      setPickedCup(null);
      setNotice("화면 크기가 바뀌어 진행 중인 판을 중지했습니다. 기록은 유지됩니다.");
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [phase]);

  useEffect(() => {
    let advance: () => void;
    let delay: number;
    switch (phase) {
      case "reveal":
        advance = () => setPhase("cover");
        delay = 1000;
        break;
      case "cover":
        advance = () => {
          setCompletedSwaps(0);
          setPhase("shuffle");
        };
        delay = 400;
        break;
      case "shuffle":
        if (completedSwaps >= swaps) { setPhase("choose"); return; }
        const next = swapCups(order, pair);
        const controller = new AbortController();
        let pause: number | undefined;
        void animateSwap(buttons.current, order, next.order, { duration: speed, signal: controller.signal }).then((finished) => {
          if (!finished || controller.signal.aborted) return;
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          pause = window.setTimeout(() => {
            if (controller.signal.aborted) return;
            setBoard(next);
            setCompletedSwaps((value) => value + 1);
          }, reduced ? 350 : 100);
        });
        return () => { controller.abort(); window.clearTimeout(pause); };
      case "win":
        advance = () => {
          setLevel(level + 1);
          setBallCup(randomCup());
          setPickedCup(null);
          setPhase("reveal");
        };
        delay = 1200;
        break;
      default:
        return;
    }
    const timer = window.setTimeout(advance, delay);
    return () => window.clearTimeout(timer);
  }, [phase, level, order, pair, completedSwaps, speed, swaps]);

  function start() {
    if (!ready || (phase !== "idle" && phase !== "lose")) return;
    setLevel(1);
    setBoard({ order: cups, pair: null });
    setCompletedSwaps(0);
    setNotice("");
    setBallCup(randomCup());
    setPickedCup(null);
    setPhase("reveal");
  }

  function choose(cup: number) {
    if (phase !== "choose") return;
    const choice = order.indexOf(cup);
    const ball = order.indexOf(ballCup);
    const correct = cup === ballCup;
    setPickedCup(cup);
    setPhase(correct ? "win" : "lose");
    setScore((current) => ({
      played: current.played + 1,
      wins: current.wins + Number(correct),
      history: recordGuess(current.history, choice, ball),
    }));
  }

  const messages: Record<Phase, string> = {
    idle: "시작을 누르고 공이 든 컵을 따라가세요.",
    reveal: "공 잘 봐",
    cover: "공 잘 봐",
    shuffle: "섞는 중…",
    choose: "공은 어느 컵?",
    win: "찾았다! 다음 레벨",
    lose: `꽝! 레벨 ${level}에서 끝 · 공은 ${order.indexOf(ballCup) + 1}번 컵`,
  };
  const answered = phase === "win" || phase === "lose";

  return <div className="panel concept-card demo-panel shell-game" data-phase={phase}>
    <div className="shell-heading"><h2>야바위</h2>
    <p className="muted">레벨 {level} · 교환 {swaps}회</p></div>
    <div className="cup-grid">
      {cups.map((cup) => {
        const position = order.indexOf(cup);
        const hasBall = cup === ballCup && (phase === "reveal" || answered);
        const lifted = hasBall || (answered && pickedCup === cup);
        return <button type="button" className="cup-button" key={cup} ref={(element) => { if (element) buttons.current[cup] = element; }} data-cup-id={cup} aria-label={`${position + 1}번 컵`}
          style={{ transform: `translateX(${position * 100}%)` }}
          disabled={phase !== "choose"} onClick={() => choose(cup)}>
          <span className="cup-visual" aria-hidden="true">
            {hasBall && <span className="cup-ball" />}
            <span className="cup-shape" data-lifted={lifted} />
          </span>
        </button>;
      })}
    </div>
    <p role="status">{notice || messages[phase]}</p>
    <div className="demo-actions">
      <button className="button primary" disabled={!ready || (phase !== "idle" && phase !== "lose")} onClick={start}>{phase === "lose" ? "다시하기" : "시작"}</button>
      <button className="button" disabled={["idle", "win", "lose"].includes(phase)} onClick={() => { setPhase("idle"); setBoard({ order: cups, pair: null }); setCompletedSwaps(0); setPickedCup(null); setNotice("진행 중인 판을 중지했습니다. 기록은 유지됩니다."); }}>판 중지</button>
      <button className="button" disabled={!ready || !score.played} onClick={() => { setScore(emptyScore); setPhase("idle"); setLevel(1); setPickedCup(null); }}>기록 초기화</button>
    </div>
    <section aria-label="게임 기록">
      <h2>게임 기록</h2><p className="muted">총 {score.played}회 · 정답 {score.wins}회</p>
      <ol className="detail-list">{score.history.map((entry, index) =>
        <li key={score.played - index}>{score.played - index}회 · {entry.choice + 1}번 선택 · {entry.correct ? "정답" : `오답 (공: ${entry.ball + 1}번)`}</li>)}</ol>
    </section>
  </div>;
}
