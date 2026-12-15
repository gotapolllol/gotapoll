//src/app/(main)/administrator/layout.js

import RoleRoute from "@/middleware/RoleRoute";

export default function AdministratorLayout({ children }) {
  return (
    <RoleRoute allowedRoles={["administrator", "admin",]}>
      {children}
    </RoleRoute>
  );
}