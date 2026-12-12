import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsClient, { resolveSettingsTab } from './SettingsClient';

// The embedded screens have their own tests; here they only report their props
jest.mock('./ProductsClient', () => ({
  __esModule: true,
  default: ({ titleAs, products }) => (
    <p>
      Products screen as {titleAs} with {products.length}
    </p>
  ),
}));
jest.mock('./CategoriesClient', () => ({
  __esModule: true,
  default: ({ titleAs, categories }) => (
    <p>
      Categories screen as {titleAs} with {categories.length}
    </p>
  ),
}));
jest.mock('./UnitsClient', () => ({
  __esModule: true,
  default: ({ titleAs, units }) => (
    <p>
      Units screen as {titleAs} with {units.length}
    </p>
  ),
}));
jest.mock('@/components/qa/ReportBugForm', () => ({
  __esModule: true,
  default: () => <form aria-label="Bug report" />,
}));
jest.mock('@/components/qa/FeedbackForm', () => ({
  __esModule: true,
  default: () => <form aria-label="Feedback" />,
}));
jest.mock('@/components/theme/ThemeToggle', () => ({
  __esModule: true,
  default: () => <div>Theme choice</div>,
}));
jest.mock('@/components/weather/WeatherSettings', () => ({
  __esModule: true,
  default: () => <div>Weather switch</div>,
}));

const data = {
  products: [{ id: 1 }, { id: 2 }],
  categories: [{ id: 1 }],
  units: [{ id: 1 }, { id: 2 }, { id: 3 }],
};

describe('resolveSettingsTab', () => {
  it('accepts the three tabs and falls back to products', () => {
    expect(resolveSettingsTab('units')).toBe('units');
    expect(resolveSettingsTab('categories')).toBe('categories');
    expect(resolveSettingsTab(undefined)).toBe('products');
    expect(resolveSettingsTab('qa')).toBe('products');
  });
});

describe('SettingsClient', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('has the Settings h1 and one h2 per section', () => {
    render(<SettingsClient {...data} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
    for (const name of ['Appearance', 'Local weather', 'Manage pantry', 'Help']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    expect(screen.getByRole('region', { name: 'Appearance' })).toHaveTextContent('Theme choice');
    expect(screen.getByRole('region', { name: 'Local weather' })).toHaveTextContent('Weather switch');
  });

  it('shows the products tab first, with its screen titled as an h3', () => {
    render(<SettingsClient {...data} />);

    expect(screen.getByRole('tablist', { name: 'Manage pantry' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Products' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Products' })).toHaveTextContent(
      'Products screen as h3 with 2'
    );
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
  });

  it('opens on the tab named by ?tab=', () => {
    render(<SettingsClient {...data} initialTab="units" />);

    expect(screen.getByRole('tab', { name: 'Units' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Units screen as h3 with 3');
  });

  it('switches tabs and keeps ?tab= in step', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/settings');
    render(<SettingsClient {...data} />);

    await user.click(screen.getByRole('tab', { name: 'Categories' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Categories screen as h3 with 1');
    expect(window.location.pathname).toBe('/settings');
    expect(window.location.search).toBe('?tab=categories');

    // The default tab needs no parameter
    await user.click(screen.getByRole('tab', { name: 'Products' }));
    expect(window.location.search).toBe('');
  });

  it('keeps the bug report under Help, behind "Report a problem"', () => {
    const { container } = render(<SettingsClient {...data} />);

    const help = screen.getByRole('region', { name: 'Help' });
    expect(help).toHaveTextContent('Report a problem');
    const details = container.querySelector('details');
    expect(help).toContainElement(details);
    expect(details).not.toHaveAttribute('open');
    expect(details.querySelector('form[aria-label="Bug report"]')).toBeInTheDocument();
  });

  it('gives people using the app a one-box feedback form instead of the QA form', () => {
    const { container } = render(<SettingsClient {...data} showQaForm={false} />);

    const help = screen.getByRole('region', { name: 'Help' });
    expect(help).toHaveTextContent('Tell us what went wrong.');
    expect(help).not.toHaveTextContent('GitHub');
    expect(container.querySelector('form[aria-label="Feedback"]')).toBeInTheDocument();
    expect(container.querySelector('form[aria-label="Bug report"]')).not.toBeInTheDocument();
  });
});
