import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { FeeRecord } from '../backend';

export function useGetStudentFeeRecords(studentId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<FeeRecord[]>({
    queryKey: ['fees', studentId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getStudentFeeRecords(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

export function useAddFeeRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ studentId, fee }: { studentId: string; fee: FeeRecord }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addFeeRecord(studentId, fee);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['fees', variables.studentId] });
    },
  });
}

export function useMarkFeeAsPaid() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ studentId, feeIndex }: { studentId: string; feeIndex: number }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markFeeAsPaid(studentId, BigInt(feeIndex));
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['fees', variables.studentId] });
    },
  });
}
