/** Glowing grid + colour blobs behind every page. Purely decorative. */
export default function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="bg-grid absolute inset-0" />
      <div className="absolute -top-32 left-[8%] h-[480px] w-[480px] rounded-full bg-cyan-500/20 blur-[120px]" />
      <div className="absolute right-[4%] top-1/3 h-[520px] w-[520px] rounded-full bg-violet-600/20 blur-[130px]" />
      <div className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full bg-fuchsia-500/10 blur-[120px]" />
    </div>
  );
}
