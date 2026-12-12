"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/patterns/PageHeader";
import EmptyState from "@/components/patterns/EmptyState";
import StatusPill from "@/components/patterns/StatusPill";
import QuantityStepper from "@/components/patterns/QuantityStepper";
import RainyNudge, { resetRainyNudge } from "@/components/patterns/RainyNudge";
import Bitbit from "@/components/mascot/Bitbit";
import WeatherChip from "@/components/weather/WeatherChip";
import { Button } from "@/components/ui/button";
import { notify } from "@/lib/notify";
import { sampleWeather } from "@/lib/weather";
import * as fx from "./fixtures";

// Fixed Manila dates so the nudge shows whatever today's season is
const BEFORE = new Date("2027-05-01T09:00:00+08:00");
const DURING = new Date("2027-07-15T09:00:00+08:00");
const OFF = new Date("2026-12-12T09:00:00+08:00");

// Made-up forecasts, fixed in time so the server and browser agree
const NOW = OFF.getTime();
const WEATHER = {
  storm: sampleWeather("storm", NOW),
  raining: sampleWeather("raining", NOW),
  rainSoon: sampleWeather("rain-soon", NOW),
  clear: sampleWeather("clear", NOW),
};

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function fireToasts(options) {
  notify.success("Rice added", options);
  notify.warning("Sardines are running low", options);
  notify.error("Couldn't save. Please try again.", options);
}

/** Every Phase 3 pattern on one page (development only). */
export default function PatternsSheet() {
  const [qty, setQty] = useState(4);
  const [big, setBig] = useState(12);

  return (
    <div className="flex flex-col gap-8">
      <Section title="Page header">
        <div className="rounded-card border bg-card p-4 shadow-card">
          <PageHeader as="h3" title="Stock list" count={12} className="mb-0" />
        </div>
        <div className="rounded-card border bg-card p-4 shadow-card">
          <PageHeader
            as="h3"
            title="Shopping list"
            count={1}
            countVariant="warning"
            description="Everything at or below its minimum"
            mascot={<Bitbit mood="worried" size="sm" alt="" />}
            className="mb-0"
          />
        </div>
      </Section>

      <Section title="Rainy season nudge">
        <RainyNudge products={fx.products} date={BEFORE} weather={null} className="mb-0" />
        <RainyNudge
          products={fx.products}
          date={DURING}
          weather={null}
          showLink={false}
          className="mb-0"
        />
        <RainyNudge products={fx.products} date={OFF} weather={null} className="mb-0" />
        <Button variant="outline" size="sm" className="self-start" onClick={resetRainyNudge}>
          Show dismissed nudges again
        </Button>
      </Section>

      <Section title="Weather alert">
        <RainyNudge products={fx.products} date={OFF} weather={WEATHER.storm} className="mb-0" />
        <RainyNudge
          products={fx.wellStocked}
          date={OFF}
          weather={WEATHER.storm}
          className="mb-0"
        />
        <RainyNudge products={fx.products} date={OFF} weather={WEATHER.raining} className="mb-0" />
        <RainyNudge products={fx.products} date={OFF} weather={WEATHER.rainSoon} className="mb-0" />
        <div className="flex flex-col gap-2 rounded-card border bg-card p-4 text-sm text-muted-foreground shadow-card">
          {Object.entries(WEATHER).map(([name, weather]) => (
            <WeatherChip key={name} weather={weather} />
          ))}
        </div>
      </Section>

      <Section title="Status and quantity">
        <div className="flex flex-wrap gap-2">
          <StatusPill status="ok" />
          <StatusPill status="low" />
          <StatusPill status="out" />
        </div>
        <div className="flex items-center justify-between rounded-card border bg-card p-4 shadow-card">
          <div>
            <p className="font-medium">Rice</p>
            <p className="text-sm text-muted-foreground tabular-nums">{qty} kg</p>
          </div>
          <QuantityStepper
            name="Rice"
            value={qty}
            onDecrease={() => setQty((q) => Math.max(0, q - 1))}
            onIncrease={() => setQty((q) => q + 1)}
          />
        </div>
        <div className="flex justify-center rounded-card border bg-card p-6 shadow-card">
          <QuantityStepper
            name="Bottled water"
            value={big}
            unit="pcs"
            size="lg"
            onDecrease={() => setBig((q) => Math.max(0, q - 1))}
            onIncrease={() => setBig((q) => q + 1)}
          />
        </div>
      </Section>

      <Section title="Toasts">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => fireToasts()}>
            Show toasts
          </Button>
        </div>
      </Section>

      <Section title="Empty states">
        <div className="rounded-card border bg-card shadow-card">
          <EmptyState
            titleAs="h3"
            mood="happy"
            title="All stocked up!"
            description="Nothing needs restocking right now."
          />
        </div>
        <div className="rounded-card border bg-card shadow-card">
          <EmptyState
            titleAs="h3"
            mood="sad"
            title="No items yet"
            description="Add the things you keep at home to start counting."
            action={<Button>Add your first item</Button>}
          />
        </div>
      </Section>

    </div>
  );
}

/** Fires the three toasts on load and keeps them open, so a screenshot can show them. */
export function ToastsOnLoad() {
  useEffect(() => {
    const id = setTimeout(() => fireToasts({ duration: Infinity }), 300);
    return () => clearTimeout(id);
  }, []);
  return <PatternsSheet />;
}
