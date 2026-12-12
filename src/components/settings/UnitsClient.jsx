"use client";

import { Ruler } from "lucide-react";
import NamedListClient from "./NamedListClient";

export default function UnitsClient({ units, titleAs = "h1" }) {
  return (
    <NamedListClient
      items={units}
      table="units"
      title="Units"
      noun="unit"
      plural="units"
      icon={Ruler}
      placeholder="Unit name (e.g. kg, pcs, bottles)"
      emptyDescription="Units say how you count things, like kg, pcs or bottles."
      titleAs={titleAs}
    />
  );
}
