import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "@/hooks/use-toast";
import { Calendar, CheckCircle, XCircle, TrendingUp, Clock, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FacialRecognition } from "@/components/facial-recognition/FacialRecognition";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  // Mock data - will be replaced with real data in Phase 6
  const [stats] = useState({
    presentToday: false,
    weeklyAttendance: 4,
    totalDays: 5,
    monthlyPercentage: 85,
    totalPresent: 17,
    totalAbsent: 3,
    totalClasses: 20,
  });

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user?.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = () => {
    setIsCameraOpen(true);
  };

  if (loading) {
    return (
      <MainLayout title="My Dashboard">
        <div className="flex justify-center items-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  const weeklyPercentage = (stats.weeklyAttendance / stats.totalDays) * 100;

  return (
    <MainLayout title="My Dashboard">
      <div className="container mx-auto p-4 space-y-6">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">Hello, {profile?.full_name || "Student"}! 👋</h2>
          <p className="text-muted-foreground">Here's your attendance overview</p>
        </div>

        {/* Today's Status Card */}
        <Card className={`border-2 ${stats.presentToday ? "border-secondary bg-secondary/5" : "border-accent bg-accent/5"}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Today's Status</p>
                <div className="flex items-center gap-2">
                  {stats.presentToday ? (
                    <>
                      <CheckCircle className="h-6 w-6 text-secondary" />
                      <span className="text-2xl font-bold text-secondary">Present</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-6 w-6 text-accent" />
                      <span className="text-2xl font-bold text-accent">Not Marked</span>
                    </>
                  )}
                </div>
              </div>
              {stats.presentToday ? (
                <Badge variant={"default"} className="text-base px-4 py-2">
                  {"✓ Marked"}
                </Badge>
              ) : (
                <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={handleMarkAttendance}>
                      <Camera className="mr-2 h-4 w-4" /> Mark Attendance
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Mark Attendance</DialogTitle>
                      <DialogDescription>
                        Center your face in the camera to mark your attendance.
                      </DialogDescription>
                    </DialogHeader>
                    <FacialRecognition />
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Attendance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              This Week
            </CardTitle>
            <CardDescription>Your attendance for the current week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Days Present</span>
                <span className="font-medium">{stats.weeklyAttendance} / {stats.totalDays}</span>
              </div>
              <Progress value={weeklyPercentage} className="h-3" />
              <p className="text-sm text-muted-foreground">
                {weeklyPercentage.toFixed(0)}% attendance this week
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              This Month
            </CardTitle>
            <CardDescription>Your monthly attendance summary</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Present</p>
                <p className="text-2xl font-bold text-secondary">{stats.totalPresent}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Absent</p>
                <p className="text-2xl font-bold text-accent">{stats.totalAbsent}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{stats.totalClasses}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Overall Rate</span>
                <span className="font-medium">{stats.monthlyPercentage}%</span>
              </div>
              <Progress value={stats.monthlyPercentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Classes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Upcoming Classes
            </CardTitle>
            <CardDescription>Your schedule for today</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Class schedule will be available after Phase 4 implementation
            </p>
          </CardContent>
        </Card>

        {/* Attendance History */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Attendance</CardTitle>
            <CardDescription>Your last 7 days of attendance</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Detailed attendance history will be available after Phase 6 implementation
            </p>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
