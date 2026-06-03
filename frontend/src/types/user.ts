export type UserRole = 'CUSTOMER' | 'ADMIN';
export type AddressType = 'HOME' | 'OFFICE' | 'OTHER';

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: number;
  userId: number;
  label: string | null;
  type: AddressType;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface AddressInput {
  // null is accepted (and sent) so a saved `Address` can seed an edit form
  // directly — the backend treats null/omitted identically for these optionals.
  label?: string | null;
  type?: AddressType;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}
