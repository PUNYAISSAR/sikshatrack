import { useState, useRef, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Camera, MapPin, CheckCircle, XCircle, Loader2, ScanFace } from "lucide-react";

type GPSStatus = "checking" | "allowed" | "denied" | "outside";

export default function FaceRecognitionScreen() {
  const { user, userRole } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<GPSStatus>("checking");
  const [manualId, setManualId] = useState("");
  const [detectedFace, setDetectedFace] = useState(false);

  useEffect(() => {
    checkGPSLocation();
  }, []);

  const checkGPSLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus("denied");
      toast({
        title: "GPS Not Available",
        description: "Your device doesn't support GPS",
        variant: "destructive",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Mock GPS check - will be implemented in Phase 7
        // For now, always allow
        setGpsStatus("allowed");
        toast({
          title: "Location Verified",
          description: "You are within school boundaries",
        });
      },
      (error) => {
        setGpsStatus("denied");
        toast({
          title: "Location Permission Denied",
          description: "Please enable location access to mark attendance",
          variant: "destructive",
        });
      }
    );
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        
        // Simulate face detection after 2 seconds
        setTimeout(() => {
          setDetectedFace(true);
        }, 2000);
      }
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Failed to access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
      setDetectedFace(false);
    }
  };

  const handleMarkAttendance = async () => {
    if (gpsStatus !== "allowed") {
      toast({
        title: "GPS Required",
        description: "Please enable location access",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false);
      toast({
        title: "Success",
        description: "Attendance marked successfully!",
      });
      stopCamera();
    }, 2000);
  };

  const handleManualEntry = () => {
    if (!manualId.trim()) {
      toast({
        title: "Error",
        description: "Please enter a student ID",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Manual Entry",
      description: `Attendance recorded for ID: ${manualId}`,
    });
    setManualId("");
  };

  return (
    <MainLayout title="Mark Attendance">
      <div className="container mx-auto p-4 max-w-4xl space-y-6">
        {/* GPS Status Card */}
        <Card className={`border-2 ${
          gpsStatus === "allowed" ? "border-secondary bg-secondary/5" :
          gpsStatus === "denied" ? "border-accent bg-accent/5" :
          ""
        }`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className={`h-6 w-6 ${
                  gpsStatus === "allowed" ? "text-secondary" : "text-accent"
                }`} />
                <div>
                  <p className="font-medium">GPS Location</p>
                  <p className="text-sm text-muted-foreground">
                    {gpsStatus === "checking" && "Checking location..."}
                    {gpsStatus === "allowed" && "Within school boundaries"}
                    {gpsStatus === "denied" && "Location access denied"}
                    {gpsStatus === "outside" && "Outside school boundaries"}
                  </p>
                </div>
              </div>
              <Badge variant={gpsStatus === "allowed" ? "default" : "destructive"}>
                {gpsStatus === "allowed" ? "Verified" : "Not Verified"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Camera Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Facial Recognition
            </CardTitle>
            <CardDescription>
              Position your face in the camera to mark attendance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Camera Preview */}
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
              {isCameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Face Detection Overlay */}
                  {detectedFace && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="relative">
                        <div className="w-64 h-64 border-4 border-secondary rounded-full animate-pulse" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Badge className="bg-secondary text-white">
                            <ScanFace className="mr-2 h-4 w-4" />
                            Face Detected
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <Camera className="h-16 w-16 mb-4" />
                  <p className="text-lg font-medium">Camera is off</p>
                  <p className="text-sm">Click "Start Camera" to begin</p>
                </div>
              )}
            </div>

            {/* Camera Controls */}
            <div className="flex gap-4">
              {!isCameraActive ? (
                <Button
                  onClick={startCamera}
                  className="flex-1"
                  size="lg"
                  disabled={gpsStatus !== "allowed"}
                >
                  <Camera className="mr-2 h-5 w-5" />
                  Start Camera
                </Button>
              ) : (
                <>
                  <Button
                    onClick={stopCamera}
                    variant="outline"
                    className="flex-1"
                    size="lg"
                  >
                    Stop Camera
                  </Button>
                  <Button
                    onClick={handleMarkAttendance}
                    className="flex-1"
                    size="lg"
                    disabled={!detectedFace || isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-5 w-5" />
                        Mark Attendance
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Manual Entry Fallback */}
        {userRole === "teacher" || userRole === "admin" ? (
          <Card>
            <CardHeader>
              <CardTitle>Manual Entry</CardTitle>
              <CardDescription>
                Enter student ID if facial recognition fails
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manualId">Student ID</Label>
                <Input
                  id="manualId"
                  placeholder="Enter student ID"
                  value={manualId}
                  onChange={(e) => setManualId(e.target.value)}
                />
              </div>
              <Button
                onClick={handleManualEntry}
                variant="outline"
                className="w-full"
                disabled={gpsStatus !== "allowed"}
              >
                Submit Manual Entry
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {/* Instructions */}
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-base">Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
              <p>Ensure you are within school premises (GPS required)</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
              <p>Position your face clearly in the camera frame</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
              <p>Wait for the system to detect and verify your face</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
              <p>Click "Mark Attendance" once your face is detected</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
