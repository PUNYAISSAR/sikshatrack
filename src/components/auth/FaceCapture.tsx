import { useState, useRef, useEffect } from "react";
import { Camera, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface FaceCaptureProps {
  onCapture: (faceData: any) => void;
  onSkip?: () => void;
}

export function FaceCapture({ onCapture, onSkip }: FaceCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [error, setError] = useState<string>("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      setError("");
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Unable to access camera. Please check permissions.");
      console.error("Camera error:", err);
    }
  };

  const captureFace = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsCapturing(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) {
      setError("Canvas not supported");
      setIsCapturing(false);
      return;
    }

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Get image data
    const imageData = canvas.toDataURL("image/jpeg", 0.8);

    // Simulate face detection/encoding (in production, use face-api.js or similar)
    // For now, we'll store the image data as the descriptor
    const faceDescriptor = {
      timestamp: Date.now(),
      imageData: imageData,
      // In production, this would be actual face encoding vectors
      descriptor: "simulated_face_encoding_" + Date.now()
    };

    // Stop camera
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }

    setCaptured(true);
    setIsCapturing(false);
    onCapture(faceDescriptor);
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Face Capture for Attendance</h3>
          <p className="text-sm text-muted-foreground">
            We'll capture your face to verify your identity during attendance marking
          </p>
        </div>

        <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
          {!stream && !captured && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Camera className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Camera not started</p>
              </div>
            </div>
          )}

          {captured && (
            <div className="absolute inset-0 flex items-center justify-center bg-success/10">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-success" />
                <p className="text-sm font-medium">Face captured successfully!</p>
              </div>
            </div>
          )}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${captured ? "hidden" : ""}`}
          />

          <canvas ref={canvasRef} className="hidden" />

          {stream && !captured && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-64 border-2 border-primary rounded-full opacity-50" />
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-destructive text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex gap-2">
          {!stream && !captured && (
            <Button onClick={startCamera} className="flex-1">
              <Camera className="w-4 h-4 mr-2" />
              Start Camera
            </Button>
          )}

          {stream && !captured && (
            <Button 
              onClick={captureFace} 
              disabled={isCapturing}
              className="flex-1"
            >
              {isCapturing ? "Capturing..." : "Capture Face"}
            </Button>
          )}

          {onSkip && !captured && (
            <Button onClick={onSkip} variant="outline">
              Skip for Now
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Your face data is stored securely and only used for attendance verification
        </p>
      </div>
    </Card>
  );
}
