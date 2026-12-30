import RoleGuard from "@/components/RoleGuard";
import WebsiteDetail from "./WebsiteDetail";

export default function Page() {
  return (
    <RoleGuard allowedRole="user">
      <WebsiteDetail />
    </RoleGuard>
  );
}