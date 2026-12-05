import React from 'react';
import { ProtocolKind } from '../engine/protocolParser';

interface OrderLifecycleDiagramProps {
  protocol: ProtocolKind;
  activeMsgType: string;
}

interface SequenceStep {
  id: string;
  from: number;
  to: number;
  label: string;
  sublabel: string;
  matchCodes: string[];
}

const FIX_ACTORS = ['Buy-Side OMS', 'Sell-Side Gateway', 'Exchange Venue'];
const FIX_STEPS: SequenceStep[] = [
  {
    id: 'nos',
    from: 0,
    to: 1,
    label: 'NewOrderSingle (35=D)',
    sublabel: 'ClOrdID=ORD-2026-8841 | Qty=2,500 @ 228.45',
    matchCodes: ['D'],
  },
  {
    id: 'ack',
    from: 1,
    to: 2,
    label: 'Route to Venue',
    sublabel: 'Risk & pre-trade credit check passed',
    matchCodes: ['D'],
  },
  {
    id: 'exec-fill',
    from: 2,
    to: 0,
    label: 'ExecutionReport (35=8, 150=F)',
    sublabel: 'LastQty=1,000 @ 228.44 | LeavesQty=1,500',
    matchCodes: ['8'],
  },
  {
    id: 'cancel',
    from: 0,
    to: 1,
    label: 'OrderCancelRequest (35=F)',
    sublabel: 'OrigClOrdID=ORD-2026-8841 -> CXL-2026-8842',
    matchCodes: ['F'],
  },
  {
    id: 'cxl-ack',
    from: 1,
    to: 0,
    label: 'ExecutionReport (35=8, 39=4)',
    sublabel: 'Canceled remaining 1,500 shares',
    matchCodes: ['9'],
  },
];

const ISO_ACTORS = ['Debtor / Corporate', 'Debtor Agent (Bank A)', 'Clearing / Creditor Agent'];
const ISO_STEPS: SequenceStep[] = [
  {
    id: 'pain001',
    from: 0,
    to: 1,
    label: 'pain.001.001.09',
    sublabel: 'CustomerCreditTransferInitiation (InstdAmt, ReqdExctnDt)',
    matchCodes: ['pain.001'],
  },
  {
    id: 'pacs008',
    from: 1,
    to: 2,
    label: 'pacs.008.001.08',
    sublabel: 'FIToFICustomerCreditTransfer (IntrBkSttlmAmt, UETR)',
    matchCodes: ['pacs.008'],
  },
  {
    id: 'camt054',
    from: 2,
    to: 1,
    label: 'pacs.002 / camt.054',
    sublabel: 'Payment Status & Settlement Confirmation',
    matchCodes: ['pacs.002', 'camt.054'],
  },
];

export const OrderLifecycleDiagram: React.FC<OrderLifecycleDiagramProps> = ({
  protocol,
  activeMsgType,
}) => {
  const isIso = protocol === 'ISO20022';
  const actors = isIso ? ISO_ACTORS : FIX_ACTORS;
  const steps = isIso ? ISO_STEPS : FIX_STEPS;

  const colX = [140, 420, 700];
  const startY = 72;
  const stepGap = 76;
  const svgHeight = startY + steps.length * stepGap + 40;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            {isIso ? 'ISO 20022 Payment Clearing Sequence' : 'FIX Order-Lifecycle Sequence'}
          </h3>
          <p className="text-xs text-slate-400">
            Active message type{' '}
            <span className="font-mono font-medium text-sky-400">{activeMsgType}</span> is
            highlighted in the protocol flow.
          </p>
        </div>
        <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300">
          {isIso ? 'Clearing & Settlement Rail' : 'Session & Application Layer'}
        </span>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 840 ${svgHeight}`}
          className="w-full min-w-[660px] select-none"
          role="img"
          aria-label="Protocol sequence diagram"
        >
          <defs>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
            </marker>
          </defs>

          {/* Lifelines */}
          {actors.map((actor, i) => {
            const x = colX[i] ?? 140;
            return (
              <g key={actor}>
                <rect
                  x={x - 98}
                  y={12}
                  width={196}
                  height={38}
                  rx={8}
                  fill="#131c2e"
                  stroke="#293548"
                  strokeWidth={1.2}
                />
                <text
                  x={x}
                  y={35}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="12.5"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {actor}
                </text>
                <line
                  x1={x}
                  y1={50}
                  x2={x}
                  y2={svgHeight - 16}
                  stroke="#1e293b"
                  strokeWidth={1.5}
                  strokeDasharray="5 5"
                />
              </g>
            );
          })}

          {/* Sequence Arrows */}
          {steps.map((step, idx) => {
            const y = startY + idx * stepGap + 24;
            const x1 = colX[step.from] ?? 140;
            const x2 = colX[step.to] ?? 420;
            const isLeftToRight = x2 > x1;
            const midX = (x1 + x2) / 2;
            const isActive = step.matchCodes.some((code) => activeMsgType.includes(code));

            return (
              <g key={step.id}>
                {isActive && (
                  <rect
                    x={Math.min(x1, x2) + 8}
                    y={y - 34}
                    width={Math.abs(x2 - x1) - 16}
                    height={52}
                    rx={8}
                    fill="rgba(56, 189, 248, 0.07)"
                    stroke="rgba(56, 189, 248, 0.25)"
                  />
                )}
                <line
                  x1={x1}
                  y1={y}
                  x2={isLeftToRight ? x2 - 6 : x2 + 6}
                  y2={y}
                  stroke={isActive ? '#38bdf8' : '#475569'}
                  strokeWidth={isActive ? 2.2 : 1.5}
                  markerEnd={isActive ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                />
                <circle cx={x1} cy={y} r={3.5} fill={isActive ? '#38bdf8' : '#64748b'} />
                <text
                  x={midX}
                  y={y - 16}
                  textAnchor="middle"
                  fill={isActive ? '#7dd3fc' : '#cbd5e1'}
                  fontSize="12"
                  fontWeight={isActive ? '600' : '500'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {step.label}
                </text>
                <text
                  x={midX}
                  y={y + 15}
                  textAnchor="middle"
                  fill={isActive ? '#bae6fd' : '#64748b'}
                  fontSize="10.5"
                  fontFamily="Inter, sans-serif"
                >
                  {step.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
