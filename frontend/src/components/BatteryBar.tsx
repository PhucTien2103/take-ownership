export function BatteryBar({ battery }: { battery: number | null }) {
  if (battery === null || battery === undefined) return null;
  const pct = Math.max(0, Math.min(100, battery));
  const fillClass =
    pct >= 50 ? "battery-bar__fill" : pct >= 25 ? "battery-bar__fill battery-bar__fill--warn" : "battery-bar__fill battery-bar__fill--low";
  return (
    <div className="battery-bar">
      <div className="battery-bar__track">
        <div className={fillClass} style={{ width: `${pct}%` }} />
      </div>
      <span className="battery-bar__label">{pct}%</span>
    </div>
  );
}
