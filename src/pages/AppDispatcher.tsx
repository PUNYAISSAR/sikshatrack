import FaceRecognitionScreen from "./attendance/FaceRecognitionScreen";

// Determine the mode from environment variables
const appMode = import.meta.env.VITE_APP_MODE || 'personal';

export default function AppDispatcher() {

  if (appMode === 'kiosk') {
    return <FaceRecognitionScreen />;
  }

  // In personal mode, you would have your main app layout and routing
  // For now, we'll just render a placeholder
  return (
    <div className="flex items-center justify-center h-screen">
      <h1 className="text-3xl font-bold">Personal Mode</h1>
      {/* You would typically have your router and main app components here */}
    </div>
  );
}
