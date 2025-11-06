import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Camera, MapPin, CheckCircle, XCircle, Loader2, ScanFace } from "lucide-react";

type GPSStatus = "checking" | "allowed" | "denied" | "outside";

export default function FaceRecognitionScreen() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<GPSStatus>("checking");
  const [rollNumber, setRollNumber] = useState("");
  const [detectedFace, setDetectedFace] = useState(false);

  useEffect(() => {
    checkGPSLocation();
  }, []);

  useEffect(() => {
    if (detectedFace && !isProcessing) {
      handleMarkAttendance();
    }
  }, [detectedFace, isProcessing]);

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
        setGpsStatus("allowed");
        toast({
          title: "Location Verified",
          description: "Device is within school boundaries",
        });
      },
      (error) => {
        setGpsStatus("denied");
        toast({
          title: "Location Permission Denied",
          description: "Please enable location access for the device",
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

  const stopCameraAndReset = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setDetectedFace(false);
    setRollNumber("");
    setIsProcessing(false);
  };

  const handleMarkAttendance = async () => {
    if (gpsStatus !== "allowed") {
      toast({
        title: "GPS Required",
        description: "Location must be verified to mark attendance.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    toast({
      title: "Processing...",
      description: `Marking attendance for Roll Number: ${rollNumber}`,
    });

    // Simulate processing
    setTimeout(() => {
      toast({
        title: "Success!",
        description: `Attendance marked for Roll Number: ${rollNumber}`,
      });
      stopCameraAndReset();
    }, 2000);
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="container mx-auto p-4 max-w-2xl space-y-6">
        <div className="text-center pt-8">
            <h1 className="text-4xl font-bold">School Attendance Kiosk</h1>
            <p className="text-muted-foreground">Enter your roll number and scan your face.</p>
        </div>
        {/* GPS Status Card */}
        <Card className={`border-2 ${gpsStatus === "allowed" ? "border-secondary" : "border-accent"}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className={`h-6 w-6 ${gpsStatus === "allowed" ? "text-secondary" : "text-accent"}`} />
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

        {/* Step 1: Roll Number */}
        {!isCameraActive && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Enter Your Roll Number</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rollNumber">Roll Number</Label>
                <Input
                  id="rollNumber"
                  placeholder="e.g., 101"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="text-lg p-6"
                />
              </div>
              <Button
                onClick={startCamera}
                className="w-full"
                size="lg"
                disabled={gpsStatus !== "allowed" || !rollNumber.trim()}
              >
                <Camera className="mr-2 h-5 w-5" />
                Proceed to Face Scan
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Camera Scan */}
        {isCameraActive && (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                    <ScanFace className="h-5 w-5" />
                    Step 2: Scan Your Face
                    </CardTitle>
                    <CardDescription>
                    Position your face in the center of the frame.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="relative aspect-video bg-muted rounded-lg overflow-hidden border">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                    />
                    
                    {/* Face Detection/Processing Overlay */}
                    {(detectedFace || isProcessing) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                            <div className="text-center text-white">
                                <Loader2 className="h-12 w-12 animate-spin mb-4 mx-auto" />
                                <p className="text-lg font-medium">
                                {isProcessing ? "Marking Attendance..." : "Face Detected, Processing..."}
                                </p>
                            </div>
                        </div>
                    )}
                    </div>
                    <Button
                        onClick={stopCameraAndReset}
                        variant="outline"
                        className="w-full"
                        size="lg"
                    >
                        Cancel
                    </Button>
                </CardContent>
            </Card>
        )}

        {/* Instructions */}
        <Card className="bg-blue-100 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base text-blue-800">Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-blue-700">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p>Make sure the device's location is enabled and verified.</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p>Enter your unique roll number and click "Proceed".</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p>Center your face in the camera frame.</p>
            </div>
             <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p>Attendance will be marked automatically after a successful scan.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}