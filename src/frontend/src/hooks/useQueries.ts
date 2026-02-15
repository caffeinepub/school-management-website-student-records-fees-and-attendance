import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

// This file is intentionally minimal as feature-specific hooks are in separate files
export function useQueries() {
  const { actor } = useActor();
  return { actor };
}
