import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { listUsers } from '@/services/user.service';
import type { UserAccount } from '@/types/security.types';

const MIN_CHARS = 2;

export interface UserPickerProps {
  label: string;
  helperText?: string;
  value: UserAccount | null;
  onChange: (user: UserAccount | null) => void;
  /** Motivo por el que una cuenta no se puede elegir, o undefined si se puede. */
  unavailable?: (user: UserAccount) => string | undefined;
  disabled?: boolean;
}

/** Busca una cuenta activa por nombre, correo o código y la deja elegida. Requiere el permiso users.read. */
export const UserPicker: React.FC<UserPickerProps> = ({ label, helperText, value, onChange, unavailable, disabled = false }) => {
  const [search, setSearch] = useState('');
  const typed = search.trim();
  const term = useDebouncedValue(typed);
  const { data, isLoading, error } = useAsyncResource(
    () => (term.length < MIN_CHARS ? Promise.resolve(null) : listUsers({ search: term, status: 'active', limit: 6 })),
    [term]
  );

  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-3">
        <Avatar name={value.name} src={value.avatarUrl} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-fg">{value.name}</span>
          <span className="block truncate text-sm text-fg-muted">{value.email}</span>
        </span>
        <IconButton label={`Dejar de usar la cuenta de ${value.name}`} onClick={() => onChange(null)} disabled={disabled}>
          <X className="h-4 w-4" />
        </IconButton>
      </div>
    );
  }

  const searching = typed.length >= MIN_CHARS;
  const pending = searching && (isLoading || term !== typed);
  const users = data?.data ?? [];
  const message = pending ? 'Buscando…' : error ? error.message : users.length === 0 ? 'Ninguna cuenta activa coincide.' : '';

  return (
    <div className="space-y-2">
      <Input
        type="search"
        autoComplete="off"
        label={label}
        helperText={helperText}
        placeholder="Nombre, correo o código"
        leftIcon={<Search className="h-4 w-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        // Enter aquí busca, no guarda el formulario
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        disabled={disabled}
      />
      <p role="status" className={searching && message ? 'px-1 text-sm text-fg-muted' : 'sr-only'}>
        {searching ? message || `${users.length} cuentas encontradas` : ''}
      </p>
      {searching && !message && (
        <ul aria-label="Cuentas encontradas" className="max-h-56 divide-y divide-border overflow-y-auto rounded-xl border border-border">
          {users.map((user) => {
            const reason = unavailable?.(user);
            return (
              <li key={user.id}>
                <button
                  type="button"
                  disabled={disabled || Boolean(reason)}
                  onClick={() => {
                    setSearch('');
                    onChange(user);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Avatar name={user.name} src={user.avatarUrl} size="xs" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-fg">{user.name}</span>
                    <span className="block truncate text-sm text-fg-muted">
                      {user.email}
                      {reason && ` · ${reason}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default UserPicker;
