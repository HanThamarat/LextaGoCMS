import { SCOPABLE_AREAS, SCOPABLE_ROLE, rolesMatrix } from "../../domain/user/permissions";
import { ASSIGNABLE_ROLES, USER_ROLES } from "../../domain/user/User";

/** "Roles & permissions" table. Read-only: the matrix lives in domain/user/permissions.ts. */
export class GetRolesMatrix {
  execute() {
    return {
      roles: USER_ROLES.map((role) => ({ role, assignable: (ASSIGNABLE_ROLES as readonly string[]).includes(role) })),
      areas: rolesMatrix(USER_ROLES),
      scope: { role: SCOPABLE_ROLE, areas: SCOPABLE_AREAS },
    };
  }
}
