import { useState, useMemo } from 'react';
import { useGetStudentRecords } from '../../hooks/students';
import { useMarkAttendance } from '../../hooks/attendance';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import AttendanceStatusSelect from '../../components/attendance/AttendanceStatusSelect';
import { Calendar, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { AttendanceStatus, type AttendanceRecord } from '../../backend';

export default function DailyAttendancePage() {
  const { data: students, isLoading } = useGetStudentRecords();
  const markAttendance = useMarkAttendance();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});
  const [isSaving, setIsSaving] = useState(false);

  const activeStudents = useMemo(() => {
    return students?.filter((s) => s.isActive) || [];
  }, [students]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAll = async () => {
    const entries = Object.entries(attendanceMap);
    if (entries.length === 0) {
      toast.error('Please mark attendance for at least one student');
      return;
    }

    setIsSaving(true);
    let successCount = 0;
    let errorCount = 0;

    for (const [studentId, status] of entries) {
      const record: AttendanceRecord = {
        studentId,
        date: selectedDate,
        status,
      };

      try {
        await markAttendance.mutateAsync({ studentId, attendance: record });
        successCount++;
      } catch (error) {
        errorCount++;
        console.error(`Failed to mark attendance for ${studentId}:`, error);
      }
    }

    setIsSaving(false);

    if (errorCount === 0) {
      toast.success(`Attendance saved for ${successCount} student(s)`);
      setAttendanceMap({});
    } else {
      toast.error(`Failed to save ${errorCount} record(s). ${successCount} saved successfully.`);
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
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Daily Attendance</h1>
        <p className="text-muted-foreground mt-1">Mark attendance for students</p>
      </div>

      {/* Date Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-end gap-4">
            <div className="flex-1 max-w-xs space-y-2">
              <Label htmlFor="attendance-date">Select Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="attendance-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Button onClick={handleSaveAll} disabled={isSaving || Object.keys(attendanceMap).length === 0}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Attendance'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Student List */}
      {activeStudents.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12">
            <div className="text-center space-y-3">
              <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold text-lg">No active students</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Add students to start taking attendance
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Students ({activeStudents.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card"
                >
                  <div>
                    <h4 className="font-medium">{student.name}</h4>
                    <p className="text-sm text-muted-foreground">ID: {student.id}</p>
                  </div>
                  <AttendanceStatusSelect
                    value={attendanceMap[student.id]}
                    onChange={(status) => handleStatusChange(student.id, status)}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
