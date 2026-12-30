import RoleGuard from "@/components/RoleGuard";
import Dashboard from "./Dashboard";

export default function DashboardPage() {
  return (
    <RoleGuard allowedRole="user">
      <Dashboard />
    </RoleGuard>
  );
}