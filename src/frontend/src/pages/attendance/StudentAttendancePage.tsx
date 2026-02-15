import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetStudentRecords } from '../../hooks/students';
import { useGetAttendanceRecordsByStudent } from '../../hooks/attendance';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Calendar, AlertCircle } from 'lucide-react';
import { AttendanceStatus } from '../../backend';

export default function StudentAttendancePage() {
  const { studentId } = useParams({ from: '/students/$studentId/attendance' });
  const navigate = useNavigate();
  const { data: students, isLoading: studentsLoading } = useGetStudentRecords();
  const { data: attendance, isLoading: attendanceLoading } = useGetAttendanceRecordsByStudent(studentId);

  const student = students?.find((s) => s.id === studentId);

  const getStatusVariant = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.present:
        return 'default';
      case AttendanceStatus.late:
        return 'secondary';
      case AttendanceStatus.absent:
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.present:
        return 'Present';
      case AttendanceStatus.late:
        return 'Late';
      case AttendanceStatus.absent:
        return 'Absent';
      default:
        return 'Unknown';
    }
  };

  if (studentsLoading || attendanceLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="space-y-6">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => navigate({ to: '/students' })}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Students
        </Button>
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
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => navigate({ to: '/students/$studentId', params: { studentId } })}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Student
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">{student.name}</h1>
        <p className="text-muted-foreground mt-1">Attendance History</p>
      </div>

      {/* Attendance Records */}
      {!attendance || attendance.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12">
            <div className="text-center space-y-3">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold text-lg">No attendance records</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Attendance records will appear here once marked
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Attendance Records ({attendance.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attendance
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((record, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg border bg-card"
                  >
                    <div className="flex items-center gap-4">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{record.date}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(record.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <Badge variant={getStatusVariant(record.status)}>
                      {getStatusLabel(record.status)}
                    </Badge>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
