import { KineticTextLoader } from '@/components/ui/kinetic-text-loader';

export default function CountryLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
      <KineticTextLoader className="text-cyan-400" />
    </div>
  );
}
