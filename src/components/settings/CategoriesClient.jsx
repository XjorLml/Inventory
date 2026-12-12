"use client";

import { Tag } from "lucide-react";
import NamedListClient from "./NamedListClient";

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
    />
  );
}
