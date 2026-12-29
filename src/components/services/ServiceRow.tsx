import type { Service } from "@/config/services";

/**
 * One full-width service row. State is shown via data-active (set by the
 * controller); the default row is rendered active, so it is bold from first paint.
 */
export function ServiceRow({ service, active = false }: { service: Service; active?: boolean }) {
  return (
    <li className="zorx-service-row" data-service={service.id} data-active={active ? "" : undefined}>
      <button type="button" className="zorx-service-button" aria-pressed={active}>
        <span className="zorx-service-label">{service.label}</span>
      </button>
    </li>
  );
}
