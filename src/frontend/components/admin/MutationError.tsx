interface MutationErrorProps {
  error: Error | null;
}

export default function MutationError({ error }: MutationErrorProps) {
  if (!error) return null;
  return <small className="mr-auto block text-danger">{error.message}</small>;
}
