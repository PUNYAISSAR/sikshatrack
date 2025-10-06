import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Plus, Users, Edit, Trash2, School } from "lucide-react";

interface Class {
  id: string;
  name: string;
  teacher: string;
  students: number;
  subjects: string[];
}

const mockClasses: Class[] = [
  { id: "1", name: "Class A", teacher: "Mr. Kumar", students: 30, subjects: ["Math", "Science", "English"] },
  { id: "2", name: "Class B", teacher: "Mrs. Sharma", students: 28, subjects: ["Math", "Science", "Hindi"] },
  { id: "3", name: "Class C", teacher: "Mr. Patel", students: 32, subjects: ["Math", "Social Studies", "English"] },
  { id: "4", name: "Class D", teacher: "Ms. Singh", students: 25, subjects: ["Math", "Science", "Computer"] },
];

export default function ClassManagement() {
  const [classes, setClasses] = useState<Class[]>(mockClasses);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");

  const handleAddClass = () => {
    if (!newClassName || !selectedTeacher) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const newClass: Class = {
      id: String(classes.length + 1),
      name: newClassName,
      teacher: selectedTeacher,
      students: 0,
      subjects: [],
    };

    setClasses([...classes, newClass]);
    setIsAddDialogOpen(false);
    setNewClassName("");
    setSelectedTeacher("");

    toast({
      title: "Class Created",
      description: `${newClassName} has been added successfully.`,
    });
  };

  const handleDeleteClass = (id: string) => {
    setClasses(classes.filter(c => c.id !== id));
    toast({
      title: "Class Deleted",
      description: "The class has been removed successfully.",
    });
  };

  return (
    <MainLayout title="Class Management">
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Class Management</h2>
            <p className="text-muted-foreground">Manage classes, teachers, and student enrollment</p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add New Class
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Class</DialogTitle>
                <DialogDescription>Add a new class to your school system</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="className">Class Name</Label>
                  <Input
                    id="className"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="e.g., Class E"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="teacher">Assign Teacher</Label>
                  <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a teacher" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Mr. Kumar">Mr. Kumar</SelectItem>
                      <SelectItem value="Mrs. Sharma">Mrs. Sharma</SelectItem>
                      <SelectItem value="Mr. Patel">Mr. Patel</SelectItem>
                      <SelectItem value="Ms. Singh">Ms. Singh</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddClass}>Create Class</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
              <School className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{classes.length}</div>
              <p className="text-xs text-muted-foreground">Active classes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {classes.reduce((sum, c) => sum + c.students, 0)}
              </div>
              <p className="text-xs text-muted-foreground">Enrolled students</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Class Size</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.round(classes.reduce((sum, c) => sum + c.students, 0) / classes.length)}
              </div>
              <p className="text-xs text-muted-foreground">Students per class</p>
            </CardContent>
          </Card>
        </div>

        {/* Classes List */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((classItem) => (
            <Card key={classItem.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl">{classItem.name}</CardTitle>
                    <CardDescription className="mt-1">
                      Teacher: {classItem.teacher}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">{classItem.students} students</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Subjects:</p>
                  <div className="flex flex-wrap gap-1">
                    {classItem.subjects.length > 0 ? (
                      classItem.subjects.map((subject, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {subject}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No subjects assigned</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 gap-2">
                    <Edit className="h-3 w-3" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-2 text-destructive hover:text-destructive"
                    onClick={() => handleDeleteClass(classItem.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </Button>
                </div>

                <Button variant="secondary" size="sm" className="w-full">
                  <Users className="h-3 w-3 mr-2" />
                  Manage Students
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
