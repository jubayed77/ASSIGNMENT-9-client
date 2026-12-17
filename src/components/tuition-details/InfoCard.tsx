export type InfoCardProps = {
  label: string;
  value: string;
};

export function InfoCard({ label, value }: InfoCardProps) {
  return (
    <div className="rounded-xl border border-indigo-100 dark:border-border bg-white dark:bg-card p-3 shadow-sm">
      <p className="text-xs text-indigo-500">{label}</p>
      <p className="mt-1 text-base font-bold text-indigo-600 break-words sm:text-xl">{value}</p>
    </div>
  );
}

export default InfoCard;
