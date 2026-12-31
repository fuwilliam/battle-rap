"use client";

import { useState } from "react";
import type { BracketRun } from "@/lib/types";
import { BracketSizePicker } from "@/components/BracketSizePicker";
import { BracketArena } from "@/components/BracketArena";

export function BracketFlow() {
  const [run, setRun] = useState<BracketRun | null>(null);

  if (!run) {
    return <BracketSizePicker onReady={setRun} />;
  }

  return <BracketArena {...run} onPlayAgain={() => setRun(null)} />;
}
