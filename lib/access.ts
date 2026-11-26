export type Role = "CUSTOMER" | "STAFF" | "ADMIN";
export function hasRole(roles: readonly Role[], required: Role): boolean {
  return roles.includes(required);
}
