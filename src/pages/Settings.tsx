import { MainLayout } from "@/components/layout/MainLayout";

export default function Settings() {
  return (
    <MainLayout title="Settings">
      <div className="container mx-auto p-4">
        <h2 className="text-2xl font-bold mb-4">Settings</h2>
        <p className="text-muted-foreground">General settings</p>
      </div>
    </MainLayout>
  );
}
