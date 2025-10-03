import { MainLayout } from "@/components/layout/MainLayout";

export default function ProfileSettings() {
  return (
    <MainLayout title="Profile">
      <div className="container mx-auto p-4">
        <h2 className="text-2xl font-bold mb-4">Profile Settings</h2>
        <p className="text-muted-foreground">Profile management will be implemented in Phase 2</p>
      </div>
    </MainLayout>
  );
}
