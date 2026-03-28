type InlineLoaderProps = {
  label?: string;
  className?: string;
};

export default function InlineLoader({ label = "Loading...", className }: InlineLoaderProps) {
  return (
    <div className={className ? className : "flex items-center justify-center py-6"}>
      <div className="flex items-center gap-3 text-sm text-gray-600">
        <div className="animate-spin rounded-full border-2 border-gray-300 border-t-blue-500 h-5 w-5" />
        <span>{label}</span>
      </div>
    </div>
  );
}

