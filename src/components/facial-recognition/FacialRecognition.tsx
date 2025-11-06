import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export function FacialRecognition() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    if (isCameraOn) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isCameraOn]);

  const startCamera = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        toast({
          title: 'Camera Error',
          description: 'Could not access the camera. Please ensure permissions are granted.',
          variant: 'destructive',
        });
        setIsCameraOn(false);
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const handleScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsScanning(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) {
      setIsScanning(false);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    const base64ImageData = imageData.split(',')[1]; // Remove the data URL prefix

    try {
      // Invoke the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('face-verify', {
        body: { image: base64ImageData },
      });

      if (error) throw error;

      if (data.match) {
        toast({
          title: 'Success',
          description: 'Attendance marked successfully!',
        });
        setIsCameraOn(false);
      } else {
        toast({
          title: 'Verification Failed',
          description: data.error || 'Face did not match. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Function Error',
        description: `Failed to call the verification function: ${error.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <div className="w-full max-w-md bg-gray-900 rounded-lg overflow-hidden relative flex items-center justify-center h-64">
        {isCameraOn ? (
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
        ) : (
          <p className="text-gray-400">Camera is off</p>
        )}
        {isScanning && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center">
            <p className="text-white mt-2 text-lg">Verifying...</p>
          </div>
        )}
      </div>
      <div className="flex space-x-4">
        {!isCameraOn ? (
          <Button onClick={() => setIsCameraOn(true)}>Turn On Camera</Button>
        ) : (
          <>
            <Button onClick={handleScan} disabled={isScanning || !isCameraOn}>
              {isScanning ? 'Verifying...' : 'Scan Face'}
            </Button>
            <Button variant="outline" onClick={() => setIsCameraOn(false)} disabled={isScanning}>
              Turn Off Camera
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
