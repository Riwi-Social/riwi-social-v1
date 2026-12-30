import { useState, type FormEvent } from 'react';
import type { FormErrors } from '../types/academic.types';
import { hasErrors } from '../utils/academic-validation';

/**
 * Local form state with submit-time validation (UI only, no persistence).
 *
 * Errors stay hidden until the first submit attempt. After that, they are
 * recomputed on every change so messages disappear as soon as the user fixes them.
 */
export function useValidatedForm<T extends object>(
  initialValues: T,
  validate: (values: T) => FormErrors<T>,
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [attempted, setAttempted] = useState(false);

  const setField = <K extends keyof T>(key: K, value: T[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (attempted) setErrors(validate(next));
  };

  const handleSubmit = (onValid: (values: T) => void) => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setAttempted(true);
    setErrors(found);
    if (!hasErrors(found)) onValid(values);
  };

  return { values, errors, setField, handleSubmit };
}
