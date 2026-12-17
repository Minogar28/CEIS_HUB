import React from 'react';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import { formatDate } from '@/helpers/utils';
import type { NewsArticle, NewsCategory } from '@/types/news.types';
import { NEWS_CATEGORIES } from '../helpers/news';
import { useNewsAdmin } from './hooks/useNewsAdmin';
import { NewsFormModal } from './components/NewsFormModal';

const CATEGORY_FILTER = NEWS_CATEGORIES.map((c) => ({
  value: c === 'Todas' ? 'all' : c,
  label: c === 'Todas' ? 'Todas las categorías' : c,
}));

export const NewsAdmin: React.FC = () => {
  const {
    list,
    editing,
    isCreating,
    pendingDelete,
    isDeleting,
    setEditing,
    setIsCreating,
    setPendingDelete,
    submit,
    remove,
    closeForm,
  } = useNewsAdmin();

  const columns: Column<NewsArticle>[] = [
    {
      key: 'title',
      header: 'Noticia',
      sortable: true,
      render: (n) => (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-fg line-clamp-1">{n.title}</span>
            {n.isFeatured && (
              <Star className="w-3.5 h-3.5 shrink-0 text-amber-500 fill-amber-500" aria-label="Destacada" />
            )}
          </div>
          <p className="text-xs text-fg-muted line-clamp-1">{n.excerpt}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Categoría',
      sortable: true,
      hideOnMobile: true,
      render: (n) => <Badge variant="primary">{n.category}</Badge>,
    },
    {
      key: 'publishedAt',
      header: 'Publicada',
      sortable: true,
      hideOnMobile: true,
      render: (n) => <span className="text-xs text-fg-muted">{formatDate(n.publishedAt)}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (n) => (
        <div className="flex items-center justify-end gap-1">
          <Can do={PERMISSIONS.NEWS_UPDATE}>
            <Button variant="ghost" size="sm" onClick={() => setEditing(n)} title="Editar noticia" className="p-2">
              <Pencil className="w-4 h-4" />
            </Button>
          </Can>
          <Can do={PERMISSIONS.NEWS_DELETE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(n)}
              title="Eliminar noticia"
              className="p-2 hover:text-rose-600"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Noticias"
        description="Comunicados publicados en el portal público."
        actions={
          <Can do={PERMISSIONS.NEWS_CREATE}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreating(true)}
            >
              Nueva noticia
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(n) => n.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin noticias"
        emptyDescription="Publica la primera o ajusta los filtros."
        toolbar={
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Buscar por título, resumen o etiqueta…"
              leftIcon={<Search className="w-4 h-4" />}
              defaultValue={list.params.search ?? ''}
              onChange={(e) => list.setParams({ search: e.target.value })}
              className="sm:max-w-xs"
            />
            <Select
              options={CATEGORY_FILTER}
              value={list.params.category ?? 'all'}
              onChange={(e) => list.setParams({ category: e.target.value as NewsCategory | 'all' })}
              className="sm:w-52"
            />
          </div>
        }
        footer={
          <Pagination page={list.page} totalPages={list.totalPages} total={list.total} onPageChange={list.setPage} />
        }
      />

      {(isCreating || editing !== null) && (
        <NewsFormModal article={editing} onClose={closeForm} onSubmit={submit} />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        isLoading={isDeleting}
        title={`Eliminar "${pendingDelete?.title}"`}
        message="La noticia dejará de verse en el portal. Esta acción no se puede deshacer."
        confirmLabel="Eliminar noticia"
      />
    </>
  );
};

export default NewsAdmin;
