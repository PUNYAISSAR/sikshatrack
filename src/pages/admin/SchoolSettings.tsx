import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { School, MapPin, Clock, Calendar, Bell, Database } from "lucide-react";

export default function SchoolSettings() {
  const [schoolName, setSchoolName] = useState("Rural Primary School");
  const [schoolCode, setSchoolCode] = useState("RPS001");
  const [address, setAddress] = useState("123 Main Street, Village");
  const [latitude, setLatitude] = useState("28.7041");
  const [longitude, setLongitude] = useState("77.1025");
  const [radius, setRadius] = useState("100");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("14:00");
  const [enableNotifications, setEnableNotifications] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);

  const handleSaveGeneral = () => {
    toast({
      title: "Settings Saved",
      description: "School information has been updated successfully.",
    });
  };

  const handleSaveGPS = () => {
    toast({
      title: "GPS Settings Saved",
      description: "School boundary has been updated successfully.",
    });
  };

  const handleSaveTimings = () => {
    toast({
      title: "Timings Saved",
      description: "Attendance timings have been updated successfully.",
    });
  };

  const handleSaveSystem = () => {
    toast({
      title: "System Settings Saved",
      description: "System preferences have been updated successfully.",
    });
  };

  return (
    <MainLayout title="School Settings">
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-bold">School Settings</h2>
          <p className="text-muted-foreground">Configure your school's system preferences</p>
        </div>

        <Tabs defaultValue="general" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="gps">GPS Boundary</TabsTrigger>
            <TabsTrigger value="timings">Timings</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <School className="h-5 w-5" />
                  School Information
                </CardTitle>
                <CardDescription>Basic information about your school</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="schoolName">School Name</Label>
                  <Input
                    id="schoolName"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Enter school name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="schoolCode">School Code</Label>
                  <Input
                    id="schoolCode"
                    value={schoolCode}
                    onChange={(e) => setSchoolCode(e.target.value)}
                    placeholder="Enter school code"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter school address"
                  />
                </div>

                <Button onClick={handleSaveGeneral}>Save General Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* GPS Boundary Settings */}
          <TabsContent value="gps">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  GPS Boundary Configuration
                </CardTitle>
                <CardDescription>Set the geographical boundary for attendance marking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                      id="latitude"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="Enter latitude"
                      type="number"
                      step="0.0001"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                      id="longitude"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="Enter longitude"
                      type="number"
                      step="0.0001"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="radius">Boundary Radius (meters)</Label>
                  <Input
                    id="radius"
                    value={radius}
                    onChange={(e) => setRadius(e.target.value)}
                    placeholder="Enter radius in meters"
                    type="number"
                  />
                  <p className="text-sm text-muted-foreground">
                    Students must be within this radius to mark attendance
                  </p>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-sm font-medium mb-2">Current Location Preview</p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>Coordinates: {latitude}, {longitude}</p>
                    <p>Radius: {radius}m from center point</p>
                    <p className="text-xs mt-2">Note: Map integration will be available in future updates</p>
                  </div>
                </div>

                <Button onClick={handleSaveGPS}>Save GPS Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Timing Settings */}
          <TabsContent value="timings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Attendance Timing Settings
                </CardTitle>
                <CardDescription>Configure attendance marking hours</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">School Start Time</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="endTime">School End Time</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4" />
                    <p className="text-sm font-medium">Holiday Calendar</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Holiday management will be available in future updates
                  </p>
                </div>

                <Button onClick={handleSaveTimings}>Save Timing Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Settings */}
          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  System Preferences
                </CardTitle>
                <CardDescription>Configure system behavior and notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4" />
                      <Label htmlFor="notifications">Enable Notifications</Label>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Receive alerts for attendance and system updates
                    </p>
                  </div>
                  <Switch
                    id="notifications"
                    checked={enableNotifications}
                    onCheckedChange={setEnableNotifications}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="backup">Automatic Data Backup</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically backup data daily
                    </p>
                  </div>
                  <Switch
                    id="backup"
                    checked={autoBackup}
                    onCheckedChange={setAutoBackup}
                  />
                </div>

                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <p className="text-sm font-medium">System Logs</p>
                  <p className="text-sm text-muted-foreground">
                    Last backup: Today at 12:00 AM
                  </p>
                  <Button variant="outline" size="sm">View System Logs</Button>
                </div>

                <Button onClick={handleSaveSystem}>Save System Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
