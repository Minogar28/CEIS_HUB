import React from 'react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterableCalendar } from './components/FilterableCalendar';

export const CalendarAdmin: React.FC = () => (
  <>
    <PageHeader title="Calendario" description="Todo lo programado y publicado, tal como lo ve la comunidad." />
    <FilterableCalendar linkToDetail={false} />
  </>
);

export default CalendarAdmin;
