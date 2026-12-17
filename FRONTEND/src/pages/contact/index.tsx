import React from 'react';
import { Archive, Search } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { cn, formatDate } from '@/helpers/utils';
import type { ContactMessage, ContactMessageStatus } from '@/types/contact.types';
import { useContactInbox } from './hooks/useContactInbox';
import { CONTACT_STATUS_FILTER, CONTACT_STATUS_META } from './helpers/contact';
import { ContactMessageModal } from './components/ContactMessageModal';

export const ContactInbox: React.FC = () => {
  const { list, reading, canManage, open, close, setStatus } = useContactInbox();

  const columns: Column<ContactMessage>[] = [
    {
      key: 'name',
      header: 'Remitente',
      sortable: true,
      render: (m) => (
        <button type="button" className="text-left min-w-0" onClick={() => open(m)}>
          <p className={cn('text-fg truncate', m.status === 'nuevo' ? 'font-bold' : 'font-medium')}>
            {m.name}
          </p>
          <p className="text-xs text-fg-muted truncate">{m.email}</p>
        </button>
      ),
    },
    {
      key: 'subject',
      header: 'Asunto',
      render: (m) => (
        <button type="button" className="text-left min-w-0" onClick={() => open(m)}>
          <p className={cn('text-fg line-clamp-1', m.status === 'nuevo' && 'font-semibold')}>{m.subject}</p>
          <p className="text-xs text-fg-muted line-clamp-1">{m.message}</p>
        </button>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      hideOnMobile: true,
      render: (m) => (
        <Badge variant={CONTACT_STATUS_META[m.status].variant}>{CONTACT_STATUS_META[m.status].label}</Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Recibido',
      sortable: true,
      hideOnMobile: true,
      render: (m) => <span className="text-xs text-fg-muted">{formatDate(m.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (m) =>
        canManage && m.status !== 'archivado' ? (
          <Button
            variant="ghost"
            size="sm"
            title="Archivar"
            className="p-2"
            onClick={() => setStatus(m, 'archivado')}
          >
            <Archive className="w-4 h-4" />
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeader
        title="Mensajes de contacto"
        description="Lo que envían estudiantes y visitantes desde la página «Sobre el CEIS»."
      />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(m) => m.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Bandeja vacía"
        emptyDescription="No hay mensajes con estos filtros."
        toolbar={
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Buscar por nombre, correo o asunto…"
              leftIcon={<Search className="w-4 h-4" />}
              defaultValue={list.params.search ?? ''}
              onChange={(e) => list.setParams({ search: e.target.value })}
              className="sm:max-w-xs"
            />
            <Select
              options={CONTACT_STATUS_FILTER}
              value={list.params.status ?? 'all'}
              onChange={(e) => list.setParams({ status: e.target.value as ContactMessageStatus | 'all' })}
              className="sm:w-48"
            />
          </div>
        }
        footer={
          <Pagination page={list.page} totalPages={list.totalPages} total={list.total} onPageChange={list.setPage} />
        }
      />

      {reading && (
        <ContactMessageModal message={reading} canManage={canManage} onClose={close} onSetStatus={setStatus} />
      )}
    </>
  );
};

export default ContactInbox;
