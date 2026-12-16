interface StorageErrorProps {
  storageError: Error | null;
}

export const StorageError = ({ storageError }: StorageErrorProps) => {
  if (!storageError) {
    return null;
  }
  return (
    <p
      role="alert"
      className="max-w-2xl mx-auto mt-6 mb-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
    >
      {storageError.message}
    </p>
  );
};
