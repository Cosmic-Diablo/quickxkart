import { useState, type FormEvent } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { Button } from '@/components/ui/Button';
import type { AddressInput, AddressType } from '@/types/user';

const ADDRESS_TYPES: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'HOME', label: 'Home' },
  { value: 'OFFICE', label: 'Office' },
  { value: 'OTHER', label: 'Other' },
];

const PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^\d{6}$/;

interface AddressFormProps {
  initial?: Partial<AddressInput>;
  onSubmit: (values: AddressInput) => void;
  onCancel?: () => void;
  isPending?: boolean;
  submitLabel?: string;
  /** Show the "Set as default" toggle (saved addresses only). */
  showIsDefault?: boolean;
}

type Errors = Partial<Record<keyof AddressInput, string>>;

/**
 * AddressForm — shared create/edit form for saved addresses AND order shipping
 * addresses. Validation mirrors the backend zod rules (Indian phone + 6-digit
 * pincode) so the user gets instant feedback before the round-trip.
 */
export function AddressForm({
  initial,
  onSubmit,
  onCancel,
  isPending = false,
  submitLabel = 'Save Address',
  showIsDefault = false,
}: AddressFormProps) {
  const [values, setValues] = useState<AddressInput>({
    label: initial?.label ?? '',
    type: initial?.type ?? 'HOME',
    fullName: initial?.fullName ?? '',
    phone: initial?.phone ?? '',
    line1: initial?.line1 ?? '',
    line2: initial?.line2 ?? '',
    city: initial?.city ?? '',
    state: initial?.state ?? '',
    pincode: initial?.pincode ?? '',
    isDefault: initial?.isDefault ?? false,
  });
  const [errors, setErrors] = useState<Errors>({});

  const set = <K extends keyof AddressInput>(key: K, value: AddressInput[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const validate = (): boolean => {
    const next: Errors = {};
    if (!values.fullName.trim()) next.fullName = 'Full name is required';
    if (!PHONE_RE.test(values.phone)) next.phone = 'Enter a valid 10-digit mobile number';
    if (!values.line1.trim()) next.line1 = 'Address line 1 is required';
    if (!values.city.trim()) next.city = 'City is required';
    if (!values.state.trim()) next.state = 'State is required';
    if (!PINCODE_RE.test(values.pincode)) next.pincode = 'Pincode must be 6 digits';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    // Normalise empty optionals to undefined/null so the backend sees clean input.
    onSubmit({
      ...values,
      label: values.label?.trim() ? values.label.trim() : undefined,
      line2: values.line2?.trim() ? values.line2.trim() : undefined,
      ...(showIsDefault ? {} : { isDefault: undefined }),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          value={values.fullName}
          onChange={(e) => set('fullName', e.target.value)}
          error={errors.fullName}
          autoComplete="name"
        />
        <Input
          label="Phone"
          value={values.phone}
          onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
          error={errors.phone}
          inputMode="numeric"
          autoComplete="tel"
        />
      </div>

      <Input
        label="Address Line 1"
        value={values.line1}
        onChange={(e) => set('line1', e.target.value)}
        error={errors.line1}
        autoComplete="address-line1"
      />
      <Input
        label="Address Line 2 (optional)"
        value={values.line2 ?? ''}
        onChange={(e) => set('line2', e.target.value)}
        autoComplete="address-line2"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="City"
          value={values.city}
          onChange={(e) => set('city', e.target.value)}
          error={errors.city}
          autoComplete="address-level2"
        />
        <Input
          label="State"
          value={values.state}
          onChange={(e) => set('state', e.target.value)}
          error={errors.state}
          autoComplete="address-level1"
        />
        <Input
          label="Pincode"
          value={values.pincode}
          onChange={(e) => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
          error={errors.pincode}
          inputMode="numeric"
          autoComplete="postal-code"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Label (optional)"
          placeholder="e.g. Mom's house"
          value={values.label ?? ''}
          onChange={(e) => set('label', e.target.value)}
        />
        <Select
          label="Type"
          options={ADDRESS_TYPES}
          value={values.type ?? 'HOME'}
          onChange={(e) => set('type', e.target.value as AddressType)}
        />
      </div>

      {showIsDefault && (
        <Checkbox
          label="Set as default address"
          checked={values.isDefault ?? false}
          onChange={(e) => set('isDefault', e.target.checked)}
        />
      )}

      <div className="mt-2 flex items-center justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="ghost" size="md" noMagnetic onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="md" noMagnetic isLoading={isPending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
