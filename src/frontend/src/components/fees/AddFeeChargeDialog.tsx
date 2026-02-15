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

interface AddFeeChargeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
}

export default function AddFeeChargeDialog({ open, onOpenChange, studentId }: AddFeeChargeDialogProps) {
  const addFee = useAddFeeRecord();
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    dueDate: '',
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
      description: formData.description.trim(),
      amount: BigInt(Math.round(Number(formData.amount))),
      isPaid: false,
      dueDate: formData.dueDate || undefined,
      createdAt: BigInt(Date.now() * 1000000),
    };

    try {
      await addFee.mutateAsync({ studentId, fee: feeRecord });
      toast.success('Charge added successfully');
      setFormData({ description: '', amount: '', dueDate: '' });
      setErrors({});
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add charge');
      console.error('Add charge error:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Fee Charge</DialogTitle>
          <DialogDescription>Create a new fee charge for this student</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g., Tuition Fee - Term 1"
              disabled={addFee.isPending}
            />
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">
              Amount ($) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="amount"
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
            <Label htmlFor="dueDate">Due Date (Optional)</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              disabled={addFee.isPending}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={addFee.isPending}>
              {addFee.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Charge'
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
