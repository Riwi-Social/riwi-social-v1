import { useState, type FormEvent } from 'react';
import { Button, Input } from '@/components/ui';
import type { TlArea } from '@/shared/types/api.types';
import { useCreateUser } from '../hooks/useUserProvisioning';
import type { ProvisionableRole } from '../types/users.types';
import {
  mapCreateUserError,
  validateUserForm,
  type UserFormErrors,
  type UserFormValues,
} from '../utils/user-form';
import { CreatedUserSummary } from './CreatedUserSummary';
import { SelectField } from './SelectField';

const INITIAL_VALUES: UserFormValues = {
  fullName: '',
  email: '',
  documentNumber: '',
  role: 'CODER',
  tlArea: '',
  academicGroupId: '',
};

/** Individual user registration (HU-08). */
export function CreateUserForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [clientErrors, setClientErrors] = useState<UserFormErrors>({});
  const createUser = useCreateUser();

  if (createUser.data) {
    const startOver = () => {
      setValues(INITIAL_VALUES);
      createUser.reset();
    };
    return <CreatedUserSummary user={createUser.data} onBack={startOver} />;
  }

  const serverErrors = createUser.error ? mapCreateUserError(createUser.error) : null;
  const errors: UserFormErrors = { ...serverErrors?.fieldErrors, ...clientErrors };

  const setValue = <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setClientErrors((current) => ({ ...current, [field]: undefined }));
    if (createUser.isError) createUser.reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateUserForm(values);
    setClientErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    createUser.mutate({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      documentNumber: values.documentNumber.trim(),
      role: values.role,
      tlArea: values.tlArea || undefined,
      academicGroupId: values.academicGroupId,
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5">
      <fieldset disabled={createUser.isPending} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <Input
          label="Nombre completo"
          autoComplete="off"
          required
          value={values.fullName}
          error={errors.fullName}
          onChange={(e) => setValue('fullName', e.target.value)}
        />
        <Input
          label="Correo electrónico"
          type="email"
          autoComplete="off"
          required
          value={values.email}
          error={errors.email}
          onChange={(e) => setValue('email', e.target.value)}
        />
        <Input
          label="Número de documento"
          autoComplete="off"
          required
          hint="Será la contraseña inicial del usuario."
          value={values.documentNumber}
          error={errors.documentNumber}
          onChange={(e) => setValue('documentNumber', e.target.value)}
        />
        <SelectField
          label="Rol"
          value={values.role}
          error={errors.role}
          onChange={(e) => setValue('role', e.target.value as ProvisionableRole)}
        >
          <option value="CODER">CODER</option>
          <option value="TL">TL</option>
          <option value="ADMIN">ADMIN</option>
        </SelectField>

        {values.role === 'TL' ? (
          <SelectField
            label="Área TL"
            required
            value={values.tlArea}
            error={errors.tlArea}
            onChange={(e) => setValue('tlArea', e.target.value as TlArea | '')}
          >
            <option value="">Selecciona un área</option>
            <option value="DEV">DEV</option>
            <option value="HSE">HSE</option>
            <option value="ENGLISH">ENGLISH</option>
          </SelectField>
        ) : null}

        <Input
          label="ID del grupo académico (opcional)"
          autoComplete="off"
          hint="UUID de un clan o ruta existente."
          value={values.academicGroupId}
          error={errors.academicGroupId}
          onChange={(e) => setValue('academicGroupId', e.target.value)}
        />
      </fieldset>

      {serverErrors?.formError ? (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-status-danger-soft px-3.5 py-3 text-sm text-status-danger"
        >
          {serverErrors.formError}
        </p>
      ) : null}

      <Button
        type="submit"
        isLoading={createUser.isPending}
        className="mt-5 w-full cursor-pointer sm:w-auto"
      >
        Registrar usuario
      </Button>
    </form>
  );
}
