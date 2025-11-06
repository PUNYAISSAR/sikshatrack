import { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toast } from "@/hooks/use-toast";
import { Camera, ClipboardList, Users, Calendar, CheckCircle, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    classes: 0,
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

  if (loading) {
    return (
      <MainLayout title="Teacher Dashboard">
        <div className="flex justify-center items-center min-h-[400px]">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Teacher Dashboard">
      <div className="container mx-auto p-4 space-y-6">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">Welcome back, {profile?.full_name || "Teacher"}!</h2>
          <p className="text-muted-foreground">Manage your classes and track attendance</p>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid gap-4 md:grid-cols-2">
            {/* Mark Attendance Card */}
            <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-semibold">Mark Attendance</h3>
                    <p className="text-sm text-muted-foreground">
                      Use facial recognition to quickly mark student attendance
                    </p>
                  </div>
                  <Button
                    size="lg"
                    onClick={() => navigate("/attendance/mark")}
                    className="w-full md:w-auto"
                  >
                    <Camera className="mr-2 h-5 w-5" />
                    Start Attendance
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Register Student Card */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-semibold">Register New Student</h3>
                    <p className="text-sm text-muted-foreground">
                      Add a new student to your school's roster.
                    </p>
                  </div>
                  <Button
                    size="lg"
                    onClick={() => navigate("/teacher/register-student")}
                    className="w-full md:w-auto"
                    variant="secondary"
                  >
                    <Users className="mr-2 h-5 w-5" />
                    Register Student
                  </Button>
                </div>
              </CardContent>
            </Card>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Classes</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.classes}</div>
              <p className="text-xs text-muted-foreground">
                Assigned classes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">
                Across all classes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Present Today</CardTitle>
              <CheckCircle className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">{stats.presentToday}</div>
              <p className="text-xs text-muted-foreground">
                Marked present
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
              <XCircle className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{stats.absentToday}</div>
              <p className="text-xs text-muted-foreground">
                Not marked yet
              </p>
            </CardContent>
          </Card>
        </div>

        {/* My Classes */}
        <Card>
          <CardHeader>
            <CardTitle>My Classes</CardTitle>
            <CardDescription>Classes you are assigned to teach</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Class information will be available after Phase 4 implementation
            </p>
          </CardContent>
        </Card>

        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Schedule
            </CardTitle>
            <CardDescription>Your classes for today</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Schedule information will be available after Phase 4 implementation
            </p>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Button
            variant="outline"
            className="h-20"
            onClick={() => navigate("/reports")}
          >
            <div className="flex flex-col items-center gap-2">
              <ClipboardList className="h-6 w-6" />
              <span>View Reports</span>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-20"
            onClick={() => navigate("/admin/classes")}
          >
            <div className="flex flex-col items-center gap-2">
              <Users className="h-6 w-6" />
              <span>My Students</span>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-20"
            onClick={() => navigate("/profile")}
          >
            <div className="flex flex-col items-center gap-2">
              <Calendar className="h-6 w-6" />
              <span>My Profile</span>
            </div>
          </Button>
        </div>
      </div>
    </MainLayout>
  );
}
