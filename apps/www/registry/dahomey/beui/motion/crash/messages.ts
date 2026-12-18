/**
 * beUI, motion/crash/messages.ts, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const crashMessages = {
  region: "Crash",
  recentCrashes: "Recent crashes",
  recentEmpty: "Recent rounds show here",
  sound: "Sound",
  auto: "Auto",
  autoOff: "Off",
  start: "Start",
  starting: "Starting…",
  cashOut: "Cash out {multiplier}",
  crashing: "Crashing…",
  skip: "Skip to crash",
  waiting: "Waiting for crash",
  playAgain: "Play again",
  stateReady: "Ready",
  stateStarting: "Starting",
  stateFlying: "In flight",
  stateCashedOut: "Cashed out",
  stateCrashed: "Crashed",
  statusIdle: "Start a round",
  statusFlying: "Cash out before it crashes",
  statusAuto: "Auto cash out at {multiplier}",
  statusCloseCall: "Crashed at {multiplier}, a close call",
  statusFlewOn: "It flew on to {multiplier}",
  statusShort: "Short of your {target} target",
  statusStillIn: "You were still in",
  cashedBadge: "Cashed out {multiplier}",
  announceStarting: "Starting round.",
  announceStarted: "Round started.",
  announceStartedAuto: "Round started. Auto cash out at {multiplier}.",
  announceStartFailed: "The round couldn't start. Try again.",
  announceCashedOut: "Cashed out at {multiplier}.",
  announceCrashed: "Crashed at {multiplier}.",
  announceLost: "Crashed at {multiplier}. The round is lost.",
  result: "Round result",
  hideResult: "Hide result and show the flight",
  crashedAt: "Crashed at",
  flight: "Flight",
  seconds: "{seconds}s",
  oddsBeaten: "Odds beaten",
  odds: "1 in {odds}",
  leftAt: "You left at",
  autoTarget: "Auto target",
  autoMark: "Auto {multiplier}",
  targetMark: "target",
  targetMarkValue: "target {multiplier}",
  lastMark: "Last {multiplier}",
  targetMarkTower: "Target {multiplier}",
};

export type CrashMessages = typeof crashMessages;
