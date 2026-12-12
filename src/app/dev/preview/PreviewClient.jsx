"use client";

import Link from "next/link";
import HomeClient from "@/components/HomeClient";
import ShoppingListClient from "@/components/ShoppingListClient";
import LowStockList from "@/components/LowStockList";
import AssistantClient from "@/components/AssistantClient";
import SettingsClient from "@/components/settings/SettingsClient";
import ProductsClient from "@/components/settings/ProductsClient";
import CategoriesClient from "@/components/settings/CategoriesClient";
import UnitsClient from "@/components/settings/UnitsClient";
import ThemeToggle from "@/components/theme/ThemeToggle";
import ReportBugForm from "@/components/qa/ReportBugForm";
import { FormDialog } from "@/components/ui/FormDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/input";
import ErrorScreen from "@/app/error";
import HomeLoading from "@/app/loading";
import ShoppingLoading from "@/app/shopping-list/loading";
import LowStockLoading from "@/app/low-stocks/loading";
import AssistantLoading from "@/app/assistant/loading";
import SettingsLoading from "@/app/settings/loading";
import ProductsLoading from "@/app/products/loading";
import CategoriesLoading from "@/app/categories/loading";
import UnitsLoading from "@/app/units/loading";
import SigningIn from "@/components/brand/SigningIn";
import BrandSheet from "./BrandSheet";
import PatternsSheet, { ToastsOnLoad } from "./PatternsSheet";
import NotFound from "@/app/not-found";
import * as fx from "./fixtures";

const noop = () => {};
const wait = () => new Promise(() => {}); // never resolves: shows the pending state

const SCREENS = {
  brand: {
    label: "Brand",
    states: {
      default: BrandSheet,
      "signing-in": SigningIn,
    },
  },
  patterns: {
    label: "Patterns",
    states: {
      default: PatternsSheet,
      toasts: ToastsOnLoad,
    },
  },
  home: {
    label: "Stock list",
    states: {
      default: () => <HomeClient products={fx.products} categories={fx.categories} />,
      stocked: () => <HomeClient products={fx.wellStocked} categories={fx.categories} />,
      empty: () => <HomeClient products={[]} categories={fx.categories} />,
    },
  },
  shopping: {
    label: "Shopping list",
    states: {
      default: () => <ShoppingListClient products={fx.lowStock} />,
      empty: () => <ShoppingListClient products={[]} />,
    },
  },
  "low-stock": {
    label: "Low stock",
    states: {
      default: () => <LowStockList products={fx.products} />,
      empty: () => <LowStockList products={fx.wellStocked} />,
    },
  },
  assistant: {
    label: "Assistant",
    states: {
      default: () => <AssistantClient />,
      chat: () => <AssistantClient initialMessages={fx.chat} />,
      error: () => <AssistantClient initialMessages={fx.chatError} />,
    },
  },
  settings: {
    label: "Settings",
    states: {
      default: () => (
        <SettingsClient products={fx.products} categories={fx.categories} units={fx.units} />
      ),
      units: () => (
        <SettingsClient
          products={fx.products}
          categories={fx.categories}
          units={fx.units}
          initialTab="units"
        />
      ),
      "report-form": () => <ReportBugForm />,
    },
  },
  products: {
    label: "Products",
    states: {
      default: () => (
        <ProductsClient products={fx.products} categories={fx.categories} units={fx.units} />
      ),
      empty: () => <ProductsClient products={[]} categories={fx.categories} units={fx.units} />,
      add: () => (
        <ProductsClient
          products={fx.products}
          categories={fx.categories}
          units={fx.units}
          openAddOnLoad
        />
      ),
    },
  },
  categories: {
    label: "Categories",
    states: {
      default: () => <CategoriesClient categories={fx.categories} />,
      empty: () => <CategoriesClient categories={[]} />,
    },
  },
  units: {
    label: "Units",
    states: {
      default: () => <UnitsClient units={fx.units} />,
      empty: () => <UnitsClient units={[]} />,
    },
  },
  sheet: {
    label: "Sheets",
    states: {
      form: () => (
        <FormDialog
          open
          onOpenChange={noop}
          title="Add Category"
          onSubmit={wait}
          submitLabel="Add Category"
        >
          <Input placeholder="Category name" defaultValue="Emergency" aria-label="Category name" />
        </FormDialog>
      ),
      confirm: () => (
        <ConfirmDialog
          open
          onOpenChange={noop}
          title="Delete Category"
          description={'Are you sure you want to delete "Emergency"? This cannot be undone.'}
          onConfirm={wait}
        />
      ),
    },
  },
  error: {
    label: "Error",
    states: {
      default: () => (
        <ErrorScreen error={new Error("Couldn't reach the pantry. Check your connection.")} reset={noop} />
      ),
      "not-found": NotFound,
    },
  },
  loading: {
    label: "Loading skeletons",
    states: {
      home: HomeLoading,
      shopping: ShoppingLoading,
      "low-stock": LowStockLoading,
      assistant: AssistantLoading,
      settings: SettingsLoading,
      products: ProductsLoading,
      categories: CategoriesLoading,
      units: UnitsLoading,
    },
  },
};

const href = (screen, state) =>
  `/dev/preview?screen=${encodeURIComponent(screen)}&state=${encodeURIComponent(state)}`;

function Index() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold">Design preview</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Real screens with sample data. Development only. Add{" "}
          <code className="font-mono text-xs">&amp;theme=dark</code> to a link to force a theme.
        </p>
      </div>
      <ThemeToggle />
      <ul className="flex flex-col gap-3">
        {Object.entries(SCREENS).map(([key, { label, states }]) => (
          <li key={key} className="rounded-card border bg-card p-4 shadow-card">
            <h3 className="text-base font-semibold">{label}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.keys(states).map((state) => (
                <Link
                  key={state}
                  href={href(key, state)}
                  className="rounded-full bg-muted px-3 py-1.5 text-sm text-foreground hover:bg-secondary"
                >
                  {state}
                </Link>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PreviewClient({ screen, state }) {
  const entry = SCREENS[screen];
  if (!entry) return <Index />;

  const Render = entry.states[state] ?? Object.values(entry.states)[0];
  return <Render />;
}
