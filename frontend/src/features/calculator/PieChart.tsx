import { rupees } from "../../loan/format";

const SWATCH = "mr-2 inline-block size-3.5 rounded-[3px] align-[-1px]";

/** Principal against interest. The amounts are also written beside the pie. */
export function PieChart({ principal, interest }: { principal: number; interest: number }) {
  const share = (principal / (principal + interest)) * 100;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-5">
      <svg
        viewBox="0 0 32 32"
        role="img"
        aria-label={`Pie chart: principal ${rupees(principal)}, interest ${rupees(interest)}`}
        className="size-[150px] flex-none"
      >
        <circle cx="16" cy="16" r="16" className="fill-interest" />
        {/* A stroke as wide as the pie, so that its dash is the principal's slice. */}
        <circle
          cx="16"
          cy="16"
          r="8"
          fill="none"
          strokeWidth="16"
          pathLength="100"
          strokeDasharray={`${share} ${100 - share}`}
          transform="rotate(-90 16 16)"
          className="stroke-brand"
        />
      </svg>
      <ul>
        <li className="mb-2">
          <span aria-hidden="true" className={`${SWATCH} bg-brand`} />
          Principal <strong>{rupees(principal)}</strong>
        </li>
        <li className="mb-2">
          <span aria-hidden="true" className={`${SWATCH} bg-interest`} />
          Interest <strong>{rupees(interest)}</strong>
        </li>
      </ul>
    </div>
  );
}
