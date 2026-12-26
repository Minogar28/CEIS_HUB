import React from 'react';
import { Archive } from 'lucide-react';
import { tableProps } from '@/hooks/usePaginatedList';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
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
          <p className="text-sm text-fg-muted truncate">{m.email}</p>
        </button>
      ),
    },
    {
      key: 'subject',
      header: 'Asunto',
      render: (m) => (
        <button type="button" className="text-left min-w-0" onClick={() => open(m)}>
          <p className={cn('text-fg line-clamp-1', m.status === 'nuevo' && 'font-semibold')}>{m.subject}</p>
          <p className="text-sm text-fg-muted line-clamp-1">{m.message}</p>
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
      render: (m) => <span className="text-sm text-fg-muted whitespace-nowrap">{formatDate(m.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (m) =>
        canManage && m.status !== 'archivado' ? (
          <IconButton label="Archivar" onClick={() => setStatus(m, 'archivado')}>
            <Archive className="w-4 h-4" />
          </IconButton>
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
        rowKey={(m) => m.id}
        label="Mensajes de contacto"
        {...tableProps(list)}
        emptyTitle="Aún no hay mensajes"
        emptyDescription="Lo que envíen desde la página «Sobre el CEIS» aparecerá aquí."
        filteredTitle={list.params.status === 'nuevo' && !list.params.search ? 'No hay mensajes nuevos' : undefined}
        clearLabel={list.params.status === 'nuevo' && !list.params.search ? 'Ver todos' : undefined}
        toolbar={
          <TableToolbar
            search={{ value: list.params.search ?? '', onChange: (search) => list.setParams({ search }), placeholder: 'Buscar por nombre, correo o asunto…' }}
            filters={[
              {
                key: 'status',
                label: 'Estado',
                options: CONTACT_STATUS_FILTER,
                value: list.params.status ?? 'all',
                onChange: (status) => list.setParams({ status: status as ContactMessageStatus | 'all' }),
              },
            ]}
          />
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
