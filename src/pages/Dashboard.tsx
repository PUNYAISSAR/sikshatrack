import { FacialRecognition } from "@/components/facial-recognition/FacialRecognition";
import { Header } from "@/components/layout/Header";

function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-800 text-white">
      <Header />
      <div className="flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-bold mb-8">Facial Recognition Attendance</h1>
        <FacialRecognition />
      </div>
    </div>
  );
}

export default Dashboard;
