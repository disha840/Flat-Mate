

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white">
      <div className="w-12 h-12 border-4 border-[#DDF2E7] border-t-[#176B50] rounded-full animate-spin" />

      <p className="mt-4 text-sm font-medium text-[#176B50]">
        Loading FlatMate...
      </p>
    </div>
  );
}
