// Sample pantry data for the design preview. Shapes match the Supabase
// selects ("*, categories(name), units(name)") the real pages use.

export const categories = [
  { id: "c1", name: "Grains" },
  { id: "c2", name: "Canned goods" },
  { id: "c3", name: "Condiments" },
  { id: "c4", name: "Emergency" },
  { id: "c5", name: "Toiletries" },
];

export const units = [
  { id: "u1", name: "kg" },
  { id: "u2", name: "can" },
  { id: "u3", name: "bottle" },
  { id: "u4", name: "pack" },
  { id: "u5", name: "pcs" },
];

const category = (id) => ({ name: categories.find((c) => c.id === id).name });
const unit = (id) => ({ name: units.find((u) => u.id === id).name });

function product(id, name, quantity, low_stock_threshold, category_id, unit_id) {
  return {
    id,
    name,
    quantity,
    low_stock_threshold,
    category_id,
    unit_id,
    categories: category(category_id),
    units: unit(unit_id),
  };
}

// A mix of well stocked, low (at or below the minimum) and out of stock
export const products = [
  product("p1", "Rice", 12, 5, "c1", "u1"),
  product("p2", "Corned beef", 1, 4, "c2", "u2"),
  product("p3", "Sardines", 0, 6, "c2", "u2"),
  product("p4", "Soy sauce", 2, 1, "c3", "u3"),
  product("p5", "Instant noodles", 3, 10, "c1", "u4"),
  product("p6", "Candles", 0, 6, "c4", "u5"),
  product("p7", "Batteries (AA)", 8, 4, "c4", "u5"),
  product("p8", "Bottled water", 24, 12, "c4", "u5"),
  product("p9", "Toothpaste", 2, 2, "c5", "u5"),
  product("p10", "Vinegar", 3, 1, "c3", "u3"),
];

export const wellStocked = products.map((p) => ({
  ...p,
  quantity: Math.max(p.quantity, p.low_stock_threshold + 3),
}));

export const lowStock = products
  .filter((p) => p.quantity <= p.low_stock_threshold)
  .sort((a, b) => a.quantity - b.quantity);

export const chat = [
  { role: "user", content: "What should I buy before the rainy season?" },
  {
    role: "assistant",
    content:
      "You're out of sardines and candles, and low on corned beef, instant noodles and toothpaste. I'd restock those first. Candles and batteries matter most if the power goes out.",
  },
  { role: "user", content: "How much rice do I have?" },
  { role: "assistant", content: "You have 12 kg of rice. That's well above your minimum of 5 kg." },
];

export const chatError = [
  { role: "user", content: "What's running low?" },
  { role: "assistant", content: "The free AI quota is used up right now. Please try again later.", error: true },
];
