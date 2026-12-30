import { ChipRadio } from '@/components/ui/ChipRadio';

export function TargetPicker({ value, onChange }: { value: number; onChange: (target: number) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Días por semana</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <ChipRadio key={n} name="target" value={n} checked={value === n} onChange={() => onChange(n)}>{n}</ChipRadio>
        ))}
      </div>
    </fieldset>
  );
}
