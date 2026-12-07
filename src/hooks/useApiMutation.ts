import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/config/api';

/** Mutation with the admin's usual side-effects: invalidate the given query keys, toast success/failure. */
export function useApiMutation<P, R = unknown>(
  request: (payload: P) => Promise<R>,
  {
    invalidate,
    success,
    failure,
  }: { invalidate: string[]; success: string | ((result: R) => string); failure: string },
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSuccess: (result) => {
      invalidate.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
      toast.success(typeof success === 'function' ? success(result) : success);
    },
    onError: (error) => toast.error(getApiErrorMessage(error, failure)),
  });
}
