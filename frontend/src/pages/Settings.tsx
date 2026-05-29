import { useState } from 'react';
import { useSettings } from '@/api/settings';
import { Card, CardBody } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { PageSpinner } from '@/components/ui/Spinner';
import { cx } from '@/lib/cx';
import { IdentityTab } from '@/components/settings/IdentityTab';
import { SeoTab } from '@/components/settings/SeoTab';
import { ProfileTab } from '@/components/settings/ProfileTab';
import { AppearanceTab } from '@/components/settings/AppearanceTab';

const TABS = [
  { key: 'identity', label: 'Site Identity' },
  { key: 'seo', label: 'SEO & Social' },
  { key: 'profile', label: 'Profile & Password' },
  { key: 'appearance', label: 'Appearance' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function Settings() {
  const [tab, setTab] = useState<TabKey>('identity');
  const settings = useSettings();

  if (settings.isLoading) return <PageSpinner />;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" subtitle="Manage your site and account settings." />

      <div className="mb-5 flex flex-wrap gap-1 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cx(
              '-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors',
              tab === t.key
                ? 'border-brand-600 text-brand-700 dark:text-brand-300'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card>
        <CardBody>
          {tab === 'identity' && settings.data && <IdentityTab settings={settings.data} />}
          {tab === 'seo' && settings.data && <SeoTab settings={settings.data} />}
          {tab === 'profile' && <ProfileTab />}
          {tab === 'appearance' && settings.data && <AppearanceTab settings={settings.data} />}
        </CardBody>
      </Card>
    </div>
  );
}
