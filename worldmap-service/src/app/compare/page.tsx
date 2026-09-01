import { Suspense } from 'react';
import { Header } from '@/components/header';
import { CountryComparison } from '@/components/country-comparison';
import { KineticTextLoader } from '@/components/ui/kinetic-text-loader';
import { supabaseClient } from '@/lib/supabase/client';
import { KNOWN_AGGREGATE_ISO3_CODES } from '@/lib/data-sources/world-bank-classifier';

interface PageProps {
  searchParams: Promise<{ countries?: string }>;
}

export default async function ComparePage({ searchParams }: PageProps) {
  const { countries } = await searchParams;
  const initialIso3List = countries
    ? countries.split(',').map((c) => c.trim().toUpperCase()).filter(Boolean)
    : ['IDN', 'USA', 'CHN'];

  // Fetch registered countries list with entity classification
  const { data: countriesData } = await supabaseClient
    .from('countries')
    .select('iso3, name, is_aggregate, entity_type')
    .order('name', { ascending: true });

  const allCountries = (countriesData || []).map((c) => ({
    iso3: c.iso3,
    name: c.name,
    is_aggregate: c.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(c.iso3),
  }));

  // Fetch observations
  const { data: obsData } = await supabaseClient
    .from('economic_observations')
    .select('country_iso3, indicator_code, period, value, status')
    .not('value', 'is', null)
    .order('period', { ascending: true });

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950">
          <KineticTextLoader className="text-cyan-400" />
        </div>
      }
    >
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <CountryComparison
            initialCountries={initialIso3List}
            allCountries={allCountries}
            allObservations={obsData || []}
          />
        </main>
      </div>
    </Suspense>
  );
}
