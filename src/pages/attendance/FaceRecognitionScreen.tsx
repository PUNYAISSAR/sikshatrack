import { MainLayout } from "@/components/layout/MainLayout";

export default function FaceRecognitionScreen() {
  return (
    <MainLayout title="Mark Attendance">
      <div className="container mx-auto p-4">
        <h2 className="text-2xl font-bold mb-4">Face Recognition</h2>
        <p className="text-muted-foreground">Face recognition will be implemented in Phase 7</p>
      </div>
    </MainLayout>
  );
}
