import React from 'react';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { useSiteSection } from '@/hooks/useSiteModules';
import { FilterableCalendar } from './components/FilterableCalendar';

export const Calendar: React.FC = () => {
  const header = useSiteSection('calendar', 'header');
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <PublicPageHeader title={header?.title} description={header?.subtitle} />
      <FilterableCalendar />
    </div>
  );
};

export default Calendar;
