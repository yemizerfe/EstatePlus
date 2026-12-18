import {
  ROLE_PERMISSIONS,
  getRolePermissions,
  hasPermission,
} from '../../src/middleware/authorize';
import type { UserRole } from '../../src/shared/types';

describe('role permissions', () => {
  it('gives admins every permission through the wildcard', () => {
    expect(getRolePermissions('admin')).toContain('*');
    expect(hasPermission('admin', 'anything:at:all')).toBe(true);
  });

  it('allows a basic user to read market data but not write it', () => {
    expect(hasPermission('user', 'market:read')).toBe(true);
    expect(hasPermission('user', 'market:write')).toBe(false);
  });

  it('lets owners create and manage their own listings', () => {
    expect(hasPermission('property_owner', 'properties:create')).toBe(true);
    expect(hasPermission('property_owner', 'listings:update_own')).toBe(true);
    expect(hasPermission('property_owner', 'market:write')).toBe(false);
  });

  it('gives analysts market, forecast and import permissions', () => {
    expect(hasPermission('analyst', 'market:write')).toBe(true);
    expect(hasPermission('analyst', 'forecasts:create')).toBe(true);
    expect(hasPermission('analyst', 'excel:import')).toBe(true);
    expect(hasPermission('analyst', 'properties:create')).toBe(false);
  });

  it('has a non-empty permission list for every role', () => {
    const roles: UserRole[] = ['user', 'property_owner', 'analyst', 'admin'];
    for (const role of roles) {
      expect(ROLE_PERMISSIONS[role].length).toBeGreaterThan(0);
    }
  });
});
