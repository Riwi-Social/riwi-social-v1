import { Search } from 'lucide-react';
import { Input } from '@/components/ui';
import type { Role, UserStatus } from '@/shared/types/api.types';
import type { UserFilters } from '../utils/filter-users';
import { SelectField } from './SelectField';

interface UserFiltersBarProps {
  filters: UserFilters;
  onChange: (filters: UserFilters) => void;
}

export function UserFiltersBar({ filters, onChange }: UserFiltersBarProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
      <Input
        label="Buscar"
        type="search"
        placeholder="Nombre o correo"
        autoComplete="off"
        leftIcon={<Search className="h-4 w-4" />}
        value={filters.search}
        onChange={(event) => onChange({ ...filters, search: event.target.value })}
      />
      <SelectField
        label="Rol"
        value={filters.role}
        onChange={(event) => onChange({ ...filters, role: event.target.value as Role | '' })}
      >
        <option value="">Todos</option>
        <option value="CODER">CODER</option>
        <option value="GRADUATE">GRADUATE</option>
        <option value="TL">TL</option>
        <option value="ADMIN">ADMIN</option>
      </SelectField>
      <SelectField
        label="Estado"
        value={filters.status}
        onChange={(event) =>
          onChange({ ...filters, status: event.target.value as UserStatus | '' })
        }
      >
        <option value="">Todos</option>
        <option value="ACTIVE">Activo</option>
        <option value="INACTIVE">Inactivo</option>
      </SelectField>
    </div>
  );
}
