//src/app/(main)/profile/layout.js

import RoleRoute from "@/middleware/RoleRoute";

export default function AdministratorLayout({ children }) {
  return (
    <RoleRoute allowedRoles={["user"]}>
      {children}
    </RoleRoute>
  );
}