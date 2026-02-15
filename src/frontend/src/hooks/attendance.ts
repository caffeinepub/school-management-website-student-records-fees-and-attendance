import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { AttendanceRecord } from '../backend';

export function useGetAttendanceRecordsByStudent(studentId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<AttendanceRecord[]>({
    queryKey: ['attendance', studentId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAttendanceRecordsByStudent(studentId);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

export function useMarkAttendance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ studentId, attendance }: { studentId: string; attendance: AttendanceRecord }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markAttendance(studentId, attendance);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance', variables.studentId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
