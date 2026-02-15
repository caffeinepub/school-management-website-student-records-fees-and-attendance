import { useState } from 'react';
import { useAddFeeRecord } from '../../hooks/fees';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { FeeRecord } from '../../backend';

interface AddFeePaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
}

export default function AddFeePaymentDialog({ open, onOpenChange, studentId }: AddFeePaymentDialogProps) {
  const addFee = useAddFeeRecord();
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.date) {
      newErrors.date = 'Date is required';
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

    const feeRecord: FeeRecord = {
      studentId,
      description: `Payment: ${formData.description.trim()}`,
      amount: BigInt(Math.round(Number(formData.amount))),
      isPaid: true,
      dueDate: formData.date,
      createdAt: BigInt(Date.now() * 1000000),
    };

    try {
      await addFee.mutateAsync({ studentId, fee: feeRecord });
      toast.success('Payment recorded successfully');
      setFormData({ description: '', amount: '', date: new Date().toISOString().split('T')[0] });
      setErrors({});
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to record payment');
      console.error('Record payment error:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
          <DialogDescription>Record a payment received from this student</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="payment-description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Input
              id="payment-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g., Tuition Payment"
              disabled={addFee.isPending}
            />
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-amount">
              Amount ($) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="payment-amount"
              type="number"
              min="0"
              step="1"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="e.g., 500"
              disabled={addFee.isPending}
            />
            {errors.amount && <p className="text-sm text-destructive">{errors.amount}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment-date">
              Payment Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="payment-date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              disabled={addFee.isPending}
            />
            {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={addFee.isPending}>
              {addFee.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Recording...
                </>
              ) : (
                'Record Payment'
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={addFee.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
