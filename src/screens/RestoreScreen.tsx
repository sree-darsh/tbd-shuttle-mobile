import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { Screen } from '@/components/Screen';
import { LoadingView } from '@/components/StatusViews';
import { useLanguage } from '@/lib/LanguageProvider';
import { getTripsHref, loadSelection, type Selection } from '@/lib/selection';

/** Where the app starts without a deep link: goes to the trips that were last shown. */
export function RestoreScreen() {
  const { t } = useLanguage();
  const [selection, setSelection] = useState<Selection | null>(null);

  useEffect(() => {
    let isMounted = true;
    loadSelection(new Date()).then((saved) => isMounted && setSelection(saved));
    return () => {
      isMounted = false;
    };
  }, []);

  if (selection) {
    return <Redirect href={getTripsHref(selection)} />;
  }
  return (
    <Screen>
      <LoadingView message={t.loadingRoutes} />
    </Screen>
  );
}
