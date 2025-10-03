import { MainLayout } from "@/components/layout/MainLayout";

export default function About() {
  return (
    <MainLayout title="About">
      <div className="container mx-auto p-4">
        <h2 className="text-2xl font-bold mb-4">About SikshaTrack</h2>
        <p className="text-muted-foreground">
          SikshaTrack is a Progressive Web App designed for rural schools to streamline
          attendance tracking through advanced facial recognition technology.
        </p>
      </div>
    </MainLayout>
  );
}
