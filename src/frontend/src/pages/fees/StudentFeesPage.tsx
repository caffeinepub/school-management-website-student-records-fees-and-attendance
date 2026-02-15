import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetStudentRecords } from '../../hooks/students';
import { useGetStudentFeeRecords } from '../../hooks/fees';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Plus, AlertCircle } from 'lucide-react';
import FeeLedger from '../../components/fees/FeeLedger';
import AddFeeChargeDialog from '../../components/fees/AddFeeChargeDialog';
import AddFeePaymentDialog from '../../components/fees/AddFeePaymentDialog';
import { useState } from 'react';

export default function StudentFeesPage() {
  const { studentId } = useParams({ from: '/students/$studentId/fees' });
  const navigate = useNavigate();
  const { data: students, isLoading: studentsLoading } = useGetStudentRecords();
  const { data: fees, isLoading: feesLoading } = useGetStudentFeeRecords(studentId);
  const [showChargeDialog, setShowChargeDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);

  const student = students?.find((s) => s.id === studentId);

  const totalCharged = fees?.reduce((sum, fee) => sum + Number(fee.amount), 0) || 0;
  const totalPaid = fees?.filter((f) => f.isPaid).reduce((sum, fee) => sum + Number(fee.amount), 0) || 0;
  const balance = totalCharged - totalPaid;

  if (studentsLoading || feesLoading) {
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
        <p className="text-muted-foreground mt-1">Fee Management</p>
      </div>

      {/* Balance Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Charged</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${totalCharged.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              ${totalPaid.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Balance Due</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${balance > 0 ? 'text-orange-600 dark:text-orange-400' : ''}`}>
              ${balance.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={() => setShowChargeDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Charge
        </Button>
        <Button variant="outline" onClick={() => setShowPaymentDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Record Payment
        </Button>
      </div>

      {/* Fee Ledger */}
      <FeeLedger fees={fees || []} studentId={studentId} />

      {/* Dialogs */}
      <AddFeeChargeDialog
        open={showChargeDialog}
        onOpenChange={setShowChargeDialog}
        studentId={studentId}
      />
      <AddFeePaymentDialog
        open={showPaymentDialog}
        onOpenChange={setShowPaymentDialog}
        studentId={studentId}
      />
    </div>
  );
}
