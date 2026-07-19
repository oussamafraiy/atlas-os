import type { ServiceResult } from "./types";

export async function serviceMutation<T>(
  mutationFn: () => Promise<ServiceResult<T>>,
  options: {
    onSuccess?: (data: T) => void;
    onError?: (error: string) => void;
    setLoading?: (loading: boolean) => void;
    setError?: (error: string | null) => void;
  } = {}
): Promise<ServiceResult<T>> {
  const { onSuccess, onError, setLoading, setError } = options;

  setLoading?.(true);
  setError?.(null);

  try {
    const result = await mutationFn();
    if (result.success && onSuccess) {
      onSuccess(result.data as T);
    } else if (!result.success && onError) {
      onError(result.error ?? "Operation failed");
      setError?.(result.error);
    }
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : "An unexpected error occurred";
    setError?.(message);
    onError?.(message);
    return { success: false, data: null, error: message };
  } finally {
    setLoading?.(false);
  }
}
