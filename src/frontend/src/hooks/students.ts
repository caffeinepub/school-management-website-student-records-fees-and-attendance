import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { StudentRecord } from '../backend';

export function useGetStudentRecords() {
  const { actor, isFetching } = useActor();

  return useQuery<StudentRecord[]>({
    queryKey: ['students'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getStudentRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddStudentRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (student: StudentRecord) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addStudentRecord(student);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useUpdateStudentRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, student }: { id: string; student: StudentRecord }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateStudentRecord(id, student);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useArchiveStudentRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.archiveStudentRecord(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}
