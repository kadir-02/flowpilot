import RoleGuard from "@/components/RoleGuard";
import Billing from "./Billing";

export default function Page() {
  return (
    <RoleGuard allowedRole="user">
      <Billing />
    </RoleGuard>
  );
}