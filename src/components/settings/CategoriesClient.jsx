"use client";

import { Tag, Umbrella } from "lucide-react";
import NamedListClient from "./NamedListClient";
import { isEmergencyCategory } from "@/lib/emergency";

// An emergency category is the typhoon kit: say so, since its name is what
// turns on the kit summary, the off-season reminder and Bitbit's tips
const TYPHOON_KIT = { icon: Umbrella, note: "Typhoon kit. Bitbit watches it all year." };
const decorate = (category) => (isEmergencyCategory(category.name) ? TYPHOON_KIT : null);

export default function CategoriesClient({ categories, titleAs = "h1" }) {
  return (
    <NamedListClient
      items={categories}
      table="categories"
      title="Categories"
      noun="category"
      plural="categories"
      icon={Tag}
      placeholder="Category name"
      emptyDescription="Categories group your items, like Grains or Canned goods."
      titleAs={titleAs}
      decorate={decorate}
    />
  );
}
