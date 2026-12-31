export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  PHARMACIST = 'PHARMACIST',
  PATHOLOGIST = 'PATHOLOGIST',
  STAFF = 'STAFF',
  PATIENT = 'PATIENT'
}

export type Permission =
  | 'users.read'
  | 'users.create'
  | 'users.update'
  | 'users.delete'
  | 'patients.read'
  | 'patients.create'
  | 'patients.update'
  | 'medicines.read'
  | 'medicines.create'
  | 'medicines.update'
  | 'medicines.delete'
  | 'inventory.read'
  | 'inventory.manage'
  | 'orders.read'
  | 'orders.manage'
  | 'pathology.read'
  | 'pathology.manage'
  | 'reports.read'
  | 'reports.create'
  | 'reports.update'
  | 'reports.verify'
  | 'reports.release'
  | 'reports.send'
  | 'revenue.read'
  | 'marketing.read'
  | 'marketing.create'
  | 'marketing.update'
  | 'marketing.publish'
  | 'marketing.delete'
  | 'coupon.manage'
  | 'notification.broadcast';

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.SUPER_ADMIN]: [
    'users.read', 'users.create', 'users.update', 'users.delete',
    'patients.read', 'patients.create', 'patients.update',
    'medicines.read', 'medicines.create', 'medicines.update', 'medicines.delete',
    'inventory.read', 'inventory.manage',
    'orders.read', 'orders.manage',
    'pathology.read', 'pathology.manage',
    'reports.read', 'reports.create', 'reports.update', 'reports.verify', 'reports.release', 'reports.send',
    'revenue.read',
    'marketing.read', 'marketing.create', 'marketing.update', 'marketing.publish', 'marketing.delete',
    'coupon.manage', 'notification.broadcast'
  ],
  [Role.ADMIN]: [
    'users.read', 'users.create', 'users.update',
    'patients.read', 'patients.create', 'patients.update',
    'medicines.read', 'medicines.create', 'medicines.update', 'medicines.delete',
    'inventory.read', 'inventory.manage',
    'orders.read', 'orders.manage',
    'pathology.read', 'pathology.manage',
    'reports.read', 'reports.create', 'reports.update', 'reports.verify', 'reports.release', 'reports.send',
    'revenue.read',
    'marketing.read', 'marketing.create', 'marketing.update', 'marketing.publish', 'marketing.delete',
    'coupon.manage', 'notification.broadcast'
  ],
  [Role.PHARMACIST]: [
    'medicines.read', 'medicines.create', 'medicines.update',
    'inventory.read', 'inventory.manage',
    'orders.read', 'orders.manage',
    'patients.read'
  ],
  [Role.PATHOLOGIST]: [
    'pathology.read', 'pathology.manage',
    'reports.read', 'reports.create', 'reports.update', 'reports.verify', 'reports.release', 'reports.send',
    'patients.read'
  ],
  [Role.STAFF]: [
    'medicines.read',
    'inventory.read',
    'orders.read',
    'pathology.read',
    'patients.read'
  ],
  [Role.PATIENT]: [
    'medicines.read',
    'pathology.read',
    'reports.read',
    'orders.read'
  ]
};
