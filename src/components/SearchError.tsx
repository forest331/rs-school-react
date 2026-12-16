interface ErrorMessageProps {
  message: string | null | undefined;
}

export const SearchError = ({ message }: ErrorMessageProps) => {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="max-w-2xl mx-auto mt-4 mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
    >
      {message}
    </p>
  );
};
