import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMarkFeeAsPaid } from '../../hooks/fees';
import { CheckCircle, DollarSign, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { FeeRecord } from '../../backend';

interface FeeLedgerProps {
  fees: FeeRecord[];
  studentId: string;
}

export default function FeeLedger({ fees, studentId }: FeeLedgerProps) {
  const markAsPaid = useMarkFeeAsPaid();

  const handleMarkAsPaid = async (feeIndex: number) => {
    try {
      await markAsPaid.mutateAsync({ studentId, feeIndex });
      toast.success('Fee marked as paid');
    } catch (error) {
      toast.error('Failed to mark fee as paid');
      console.error('Mark as paid error:', error);
    }
  };

  if (fees.length === 0) {
    return (
      <Card>
        <CardContent className="pt-12 pb-12">
          <div className="text-center space-y-3">
            <DollarSign className="h-12 w-12 mx-auto text-muted-foreground" />
            <div>
              <h3 className="font-semibold text-lg">No fee records</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Add a charge or payment to get started
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fee Ledger</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {fees.map((fee, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h4 className="font-medium">{fee.description}</h4>
                  <Badge variant={fee.isPaid ? 'default' : 'secondary'}>
                    {fee.isPaid ? 'Paid' : 'Unpaid'}
                  </Badge>
                </div>
                <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                  <span>Amount: ${Number(fee.amount).toLocaleString()}</span>
                  {fee.dueDate && <span>Due: {fee.dueDate}</span>}
                  <span>Created: {new Date(Number(fee.createdAt) / 1000000).toLocaleDateString()}</span>
                </div>
              </div>
              {!fee.isPaid && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleMarkAsPaid(index)}
                  disabled={markAsPaid.isPending}
                >
                  {markAsPaid.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark Paid
                    </>
                  )}
                </Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
