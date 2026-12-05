import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Filter } from 'lucide-react';
import {
  diffProtocolMessages,
  SAMPLE_MESSAGES,
  DiffRow,
} from '../engine/protocolParser';

interface DiffViewerProps {
  currentRaw: string;
}

const STATUS_BADGES: Record<DiffRow['status'], string> = {
  UNCHANGED: 'bg-slate-800/80 text-slate-400 border-slate-700/80',
  CHANGED: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  ADDED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  REMOVED: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
};

export const DiffViewer: React.FC<DiffViewerProps> = ({ currentRaw }) => {
  const [leftRaw, setLeftRaw] = useState<string>(currentRaw || SAMPLE_MESSAGES[0]!.raw);
  const [rightRaw, setRightRaw] = useState<string>(SAMPLE_MESSAGES[1]!.raw);
  const [onlyDiffs, setOnlyDiffs] = useState<boolean>(false);

  const rows = useMemo(() => diffProtocolMessages(leftRaw, rightRaw), [leftRaw, rightRaw]);
  const visibleRows = useMemo(
    () => (onlyDiffs ? rows.filter((r) => r.status !== 'UNCHANGED') : rows),
    [rows, onlyDiffs]
  );

  const counts = useMemo(() => {
    let changed = 0;
    let added = 0;
    let removed = 0;
    for (const r of rows) {
      if (r.status === 'CHANGED') changed++;
      if (r.status === 'ADDED') added++;
      if (r.status === 'REMOVED') removed++;
    }
    return { changed, added, removed };
  }, [rows]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Baseline (Left)
            </span>
            <select
              aria-label="Select baseline sample"
              onChange={(e) => {
                if (e.target.value === '__CURRENT__') {
                  setLeftRaw(currentRaw);
                } else {
                  const found = SAMPLE_MESSAGES.find((s) => s.id === e.target.value);
                  if (found) setLeftRaw(found.raw);
                }
              }}
              defaultValue=""
              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="" disabled>
                Load sample...
              </option>
              <option value="__CURRENT__">Current Editor Payload</option>
              {SAMPLE_MESSAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({s.badge})
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={leftRaw}
            onChange={(e) => setLeftRaw(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full rounded-lg border border-slate-800 bg-[#090d16] p-3 font-mono text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f1522] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Comparison (Right)
            </span>
            <select
              aria-label="Select comparison sample"
              onChange={(e) => {
                if (e.target.value === '__CURRENT__') {
                  setRightRaw(currentRaw);
                } else {
                  const found = SAMPLE_MESSAGES.find((s) => s.id === e.target.value);
                  if (found) setRightRaw(found.raw);
                }
              }}
              defaultValue="fix-exec"
              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="__CURRENT__">Current Editor Payload</option>
              {SAMPLE_MESSAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({s.badge})
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={rightRaw}
            onChange={(e) => setRightRaw(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full rounded-lg border border-slate-800 bg-[#090d16] p-3 font-mono text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0f1522] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
            <ArrowLeftRight className="h-3.5 w-3.5 text-sky-400" />
            Diff Summary:
          </span>
          <span className="tabular-nums rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">
            {counts.changed} Changed
          </span>
          <span className="tabular-nums rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
            {counts.added} Added
          </span>
          <span className="tabular-nums rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-rose-300">
            {counts.removed} Removed
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOnlyDiffs((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            onlyDiffs
              ? 'border-sky-500/50 bg-sky-500/15 text-sky-300'
              : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          {onlyDiffs ? 'Showing Differences Only' : 'Show Differences Only'}
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0f1522]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/70 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3 font-medium">Tag / XPath</th>
                <th className="px-4 py-3 font-medium">Field Name</th>
                <th className="px-4 py-3 font-medium">Baseline Value</th>
                <th className="px-4 py-3 font-medium">Comparison Value</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No differences detected between the two payloads.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => (
                  <tr
                    key={row.key}
                    className={
                      row.status === 'UNCHANGED'
                        ? 'hover:bg-slate-900/40'
                        : 'bg-slate-900/30 hover:bg-slate-900/60'
                    }
                  >
                    <td className="px-4 py-2.5 font-mono text-sky-300">{row.key}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-200">{row.name}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-300">
                      {row.leftValue ?? <span className="text-slate-600">—</span>}
                      {row.leftDecoded && (
                        <span className="ml-1.5 text-[11px] font-sans text-slate-400">
                          ({row.leftDecoded})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-300">
                      {row.rightValue ?? <span className="text-slate-600">—</span>}
                      {row.rightDecoded && (
                        <span className="ml-1.5 text-[11px] font-sans text-slate-400">
                          ({row.rightDecoded})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          STATUS_BADGES[row.status]
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
