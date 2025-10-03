import { MainLayout } from "@/components/layout/MainLayout";

export default function LoginScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary mb-4">
            <span className="text-2xl font-bold text-primary-foreground">ST</span>
          </div>
          <h1 className="text-3xl font-bold">SikshaTrack</h1>
          <p className="text-muted-foreground mt-2">Facial Recognition Attendance System</p>
        </div>
        
        <div className="bg-card p-6 rounded-lg border shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Login - Placeholder</h2>
          <p className="text-muted-foreground">Authentication will be implemented in Phase 5</p>
        </div>
      </div>
    </div>
  );
}
