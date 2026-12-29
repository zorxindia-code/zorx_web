import type { Service } from "@/config/services";

/**
 * One full-width service row. State is shown via data-active (set by the
 * controller); the default row is rendered active, so it is bold from first paint.
 */
export function ServiceRow({ service, active = false }: { service: Service; active?: boolean }) {
  return (
    <li className="zorx-service-row" data-service={service.id} data-active={active ? "" : undefined}>
      <button type="button" className="zorx-service-button" aria-pressed={active}>
        <span className="zorx-service-label">
          <span className="zorx-service-text">{service.label}</span>
          {/* The same live text, drawn (see .zorx-service-ink). Baseline: Outfit's
              ascent 1000 / descent 260 per 1000, line-height 1 → 0.87em. */}
          <svg className="zorx-service-ink" aria-hidden="true" focusable="false">
            <text x="0" y="0.87em">
              {service.label.toUpperCase()}
            </text>
          </svg>
        </span>
      </button>
    </li>
  );
}
