import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from '@tanstack/react-router';
import { useGetStudentRecords, useAddStudentRecord, useUpdateStudentRecord } from '../../hooks/students';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { StudentRecord } from '../../backend';

export default function StudentFormPage() {
  const params = useParams({ strict: false });
  const navigate = useNavigate();
  const { data: students } = useGetStudentRecords();
  const addStudent = useAddStudentRecord();
  const updateStudent = useUpdateStudentRecord();

  const studentId = 'studentId' in params ? params.studentId : null;
  const isEditMode = !!studentId;
  const existingStudent = students?.find((s) => s.id === studentId);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    dateOfBirth: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditMode && existingStudent) {
      setFormData({
        id: existingStudent.id,
        name: existingStudent.name,
        dateOfBirth: existingStudent.dateOfBirth,
      });
    }
  }, [isEditMode, existingStudent]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.id.trim()) {
      newErrors.id = 'Student ID is required';
    }
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.dateOfBirth.trim()) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    const studentRecord: StudentRecord = {
      id: formData.id.trim(),
      name: formData.name.trim(),
      dateOfBirth: formData.dateOfBirth.trim(),
      isActive: true,
      createdAt: existingStudent?.createdAt || BigInt(Date.now() * 1000000),
    };

    try {
      if (isEditMode) {
        await updateStudent.mutateAsync({ id: studentId, student: studentRecord });
        toast.success('Student updated successfully');
      } else {
        await addStudent.mutateAsync(studentRecord);
        toast.success('Student added successfully');
      }
      navigate({ to: '/students' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to save student');
      console.error('Save error:', error);
    }
  };

  const isPending = addStudent.isPending || updateStudent.isPending;

  return (
    <div className="space-y-6 max-w-2xl">
      <Link to="/students">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Students
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>{isEditMode ? 'Edit Student' : 'Add New Student'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="id">
                Student ID <span className="text-destructive">*</span>
              </Label>
              <Input
                id="id"
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                disabled={isPending || isEditMode}
                placeholder="e.g., STU001"
              />
              {errors.id && <p className="text-sm text-destructive">{errors.id}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isPending}
                placeholder="e.g., John Doe"
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">
                Date of Birth <span className="text-destructive">*</span>
              </Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                disabled={isPending}
              />
              {errors.dateOfBirth && <p className="text-sm text-destructive">{errors.dateOfBirth}</p>}
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>{isEditMode ? 'Update Student' : 'Add Student'}</>
                )}
              </Button>
              <Link to="/students">
                <Button type="button" variant="outline" disabled={isPending}>
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
