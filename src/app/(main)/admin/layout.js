//src/app/(main)/admin/layout.js

import RoleRoute from "@/middleware/RoleRoute";

export default function AdminLayout({ children }) {
  return (
    <RoleRoute allowedRoles={["admin"]}>
      {children}
    </RoleRoute>
  );
}