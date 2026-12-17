type FieldErrorProps = {
  message?: string;
};

// ফিল্ডের নিচে validation error দেখায়
export function FieldError({ message }: FieldErrorProps) {
  if (!message) return null;

  return (
    <p className="text-xs font-medium text-red-500 dark:text-red-400">
      {message}
    </p>
  );
}
