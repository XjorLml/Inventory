"use client";

import { useState } from "react";
import Bitbit, { POSES } from "@/components/mascot/Bitbit";
import BitbitMark from "@/components/mascot/BitbitMark";
import Wordmark from "@/components/brand/Wordmark";
import Logo from "@/components/brand/Logo";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Button } from "@/components/ui/button";

const MOOD_OPTIONS = [
  { value: "happy", label: "Happy" },
  { value: "worried", label: "Worried" },
  { value: "sad", label: "Sad" },
];

/** Every brand piece on one page, for review and screenshots. */
export default function BrandSheet() {
  const [mood, setMood] = useState("happy");
  const [rainy, setRainy] = useState(false);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Wordmark</h2>
        <Wordmark className="text-6xl" />
        <Wordmark className="text-3xl" />
        <div className="flex items-center gap-6">
          <Logo />
          <Logo markSize={22} wordmarkClassName="text-base" />
          <BitbitMark size={16} />
          <BitbitMark size={32} />
          <BitbitMark size={48} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Mood (tap Bitbit for a tip)</h2>
        <div className="flex flex-col items-center gap-4 rounded-card border bg-card p-6 pt-20 shadow-card">
          <Bitbit mood={mood} size="lg" interactive rainy={rainy} />
          <SegmentedControl
            label="Mood"
            options={MOOD_OPTIONS}
            value={mood}
            onChange={setMood}
            className="w-full"
          />
          <Button variant="outline" size="sm" onClick={() => setRainy((r) => !r)}>
            Rainy bob: {rainy ? "on" : "off"}
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Poses</h2>
        <ul className="grid grid-cols-3 gap-3">
          {POSES.map((pose) => (
            <li key={pose} className="flex flex-col items-center gap-1 rounded-xl border bg-card p-2">
              <Bitbit pose={pose} size="sm" />
              <span className="text-xs text-muted-foreground">{pose}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
