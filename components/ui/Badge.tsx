import clsx from "clsx";

type BadgeVariant = "success" | "warning" | "danger" | "default" | "info";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
  default: "bg-slate-50 text-slate-600 border-slate-200",
};

export default function Badge({ label, variant = "default" }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        variantStyles[variant]
      )}
    >
      {label}
    </span>
  );
}
