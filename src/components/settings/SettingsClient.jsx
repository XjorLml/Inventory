'use client'

import { useState } from 'react'
import { ChevronDown, MessageCircleWarning, Package, Ruler, Tag } from 'lucide-react'
import ProductsClient from './ProductsClient'
import CategoriesClient from './CategoriesClient'
import UnitsClient from './UnitsClient'
import ReportBugForm from '@/components/qa/ReportBugForm'
import FeedbackForm from '@/components/qa/FeedbackForm'
import ThemeToggle from '@/components/theme/ThemeToggle'
import WeatherSettings from '@/components/weather/WeatherSettings'
import PageHeader from '@/components/patterns/PageHeader'
import { SegmentedControl, tabPanelProps } from '@/components/ui/segmented-control'

export const SETTINGS_TABS = [
  { value: 'products', label: 'Products', icon: Package },
  { value: 'categories', label: 'Categories', icon: Tag },
  { value: 'units', label: 'Units', icon: Ruler },
]
const DEFAULT_TAB = SETTINGS_TABS[0].value
const MANAGE_ID = 'settings-manage'

// The full QA form (steps, expected/actual, logs, GitHub links) is a
// developer tool; people using the app get a one-box form instead
const SHOW_QA_FORM = process.env.NODE_ENV !== 'production'

/** The tab named in ?tab=, or the first one when it names no tab. */
export function resolveSettingsTab(tab) {
  return SETTINGS_TABS.some((t) => t.value === tab) ? tab : DEFAULT_TAB
}

function Section({ id, title, description, children }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      {description && (
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-3">{children}</div>
    </section>
  )
}

export default function SettingsClient({
  products,
  categories,
  units,
  initialTab,
  showQaForm = SHOW_QA_FORM,
}) {
  const [tab, setTab] = useState(() => resolveSettingsTab(initialTab))

  // Keep ?tab= in step, so a refresh or a shared link opens the same tab
  const changeTab = (value) => {
    setTab(value)
    const params = new URLSearchParams(window.location.search)
    if (value === DEFAULT_TAB) params.delete('tab')
    else params.set('tab', value)
    const query = params.toString()
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  }

  // Under the Settings h1 and the "Manage pantry" h2, their titles are h3
  const panels = {
    products: (
      <ProductsClient titleAs="h3" products={products} categories={categories} units={units} />
    ),
    categories: <CategoriesClient titleAs="h3" categories={categories} />,
    units: <UnitsClient titleAs="h3" units={units} />,
  }

  return (
    <div>
      <PageHeader title="Settings" />

      <div className="flex flex-col gap-8">
        <Section
          id="settings-appearance"
          title="Appearance"
          description="Choose light, dark, or match your device."
        >
          <ThemeToggle />
        </Section>

        <Section
          id="settings-weather"
          title="Local weather"
          description="Bitbit can warn you when rain or a storm is coming where you are."
        >
          <WeatherSettings />
        </Section>

        <Section
          id="settings-manage-heading"
          title="Manage pantry"
          description="Your products, and the categories and units they use."
        >
          <SegmentedControl
            variant="tabs"
            idBase={MANAGE_ID}
            label="Manage pantry"
            options={SETTINGS_TABS}
            value={tab}
            onChange={changeTab}
            className="mb-5"
          />
          {/* Every panel stays mounted (hidden when inactive), so each keeps
              its search and sort, and every tab's aria-controls has a target */}
          {SETTINGS_TABS.map(({ value }) => (
            <div
              key={value}
              {...tabPanelProps(MANAGE_ID, value)}
              hidden={value !== tab}
              className="rounded-card outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
            >
              {panels[value]}
            </div>
          ))}
        </Section>

        <Section id="settings-help" title="Help">
          <details className="group rounded-card border bg-card shadow-card">
            <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-card p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 [&::-webkit-details-marker]:hidden">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rain-soft text-rain">
                <MessageCircleWarning size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">Report a problem</span>
                <span className="block text-sm text-muted-foreground">
                  {showQaForm
                    ? 'QA bug report to GitHub Issues (not shown in production).'
                    : 'Tell us what went wrong.'}
                </span>
              </span>
              <ChevronDown
                size={20}
                aria-hidden="true"
                className="shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="border-t p-4">
              {showQaForm ? <ReportBugForm /> : <FeedbackForm />}
            </div>
          </details>
        </Section>
      </div>

    </div>
  )
}
