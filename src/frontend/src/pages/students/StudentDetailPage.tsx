import { Link, useParams, useNavigate } from '@tanstack/react-router';
import { useGetStudentRecords, useArchiveStudentRecord } from '../../hooks/students';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, 
  Edit, 
  Archive, 
  DollarSign, 
  Calendar,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function StudentDetailPage() {
  const { studentId } = useParams({ from: '/students/$studentId' });
  const navigate = useNavigate();
  const { data: students, isLoading } = useGetStudentRecords();
  const archiveStudent = useArchiveStudentRecord();

  const student = students?.find((s) => s.id === studentId);

  const handleArchive = async () => {
    try {
      await archiveStudent.mutateAsync(studentId);
      toast.success('Student archived successfully');
      navigate({ to: '/students' });
    } catch (error) {
      toast.error('Failed to archive student');
      console.error('Archive error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="space-y-6">
        <Link to="/students">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Students
          </Button>
        </Link>
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>Student not found</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/students">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Students
          </Button>
        </Link>
        <div className="flex gap-2">
          <Button 
            variant="outline"
            onClick={() => navigate({ to: '/students/$studentId/edit', params: { studentId } })}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          {student.isActive && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" disabled={archiveStudent.isPending}>
                  {archiveStudent.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Archive className="h-4 w-4 mr-2" />
                  )}
                  Archive
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Archive Student?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will mark the student as archived. They will no longer appear in active student lists.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleArchive}>Archive</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {/* Student Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">{student.name}</CardTitle>
            <Badge variant={student.isActive ? 'default' : 'secondary'}>
              {student.isActive ? 'Active' : 'Archived'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Student ID</p>
              <p className="text-base mt-1">{student.id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
              <p className="text-base mt-1">{student.dateOfBirth}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Enrolled Since</p>
              <p className="text-base mt-1">
                {new Date(Number(student.createdAt) / 1000000).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card 
          className="hover:shadow-md transition-shadow cursor-pointer h-full"
          onClick={() => navigate({ to: '/students/$studentId/fees', params: { studentId } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Fee Management</h3>
                <p className="text-sm text-muted-foreground">View and manage fees</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="hover:shadow-md transition-shadow cursor-pointer h-full"
          onClick={() => navigate({ to: '/students/$studentId/attendance', params: { studentId } })}
        >
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Attendance History</h3>
                <p className="text-sm text-muted-foreground">View attendance records</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
