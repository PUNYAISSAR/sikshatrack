
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useNavigate } from "react-router-dom";

export default function CreateStudentScreen() {
  const { user } = useAuth(); // The logged-in teacher
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  // Form fields for the new student
  const [fullName, setFullName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [parentsPhoneNumber, setParentsPhoneNumber] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName || !rollNumber || !className || !section || !parentsPhoneNumber) {
        toast({
          title: "Error",
          description: "Please fill in all fields.",
          variant: "destructive",
        });
        return;
    }

    setIsLoading(true);

    // --- Backend Logic (Simulation) ---
    // In the next step, I will replace this with a call to a secure backend function
    // that creates the student user and profile in the database.
    console.log("Creating student with the following details:", {
        fullName,
        rollNumber,
        className,
        section,
        parentsPhoneNumber,
        school_code: user?.profile?.school_code, // Assumes profile is loaded in useAuth
        role: 'student'
    });

    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulating network request

    toast({
      title: "Student Details Saved",
      description: "Proceeding to Face Capture.",
    });

    // In the real implementation, we would get the new student's ID
    // and navigate to the face capture page for that specific user.
    // For now, we can simulate this navigation.
    // navigate(`/teacher/register-face/${newStudentId}`);
    
    setIsLoading(false);
  };

  return (
    <div className="p-4 sm:p-6 md:p-8">
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle className="text-2xl">Register New Student</CardTitle>
                <CardDescription>
                  Enter the student's details below. The school code will be automatically assigned.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Student's full name" required />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="rollNumber">Roll Number</Label>
                            <Input id="rollNumber" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} placeholder="e.g., 101" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="className">Class</Label>
                            <Input id="className" value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g., 10" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="section">Section</Label>
                            <Input id="section" value={section} onChange={(e) => setSection(e.target.value)} placeholder="e.g., A" required />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="parentsPhoneNumber">Parent's Phone Number</Label>
                        <Input id="parentsPhoneNumber" type="tel" value={parentsPhoneNumber} onChange={(e) => setParentsPhoneNumber(e.target.value)} placeholder="+91 98765 43210" required />
                    </div>

                    <Button type="submit" className="w-full !mt-8" disabled={isLoading}>
                      {isLoading ? <LoadingSpinner size="sm" className="mr-2" /> : 'Register Student & Proceed to Face Capture'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    </div>
  );
}
