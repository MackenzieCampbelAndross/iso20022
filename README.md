# FIX Protocol & ISO 20022 Message Parser / Validator

Zero-dependency institutional protocol inspector for **FIX 4.2 / 4.4** (`tag=value`) and **ISO 20022 XML** (`pacs.008`, `pain.001`) financial messages.

## Features

- **FIX 4.2 / 4.4 Parser & Framing Validator** (`src/engine/protocolParser.ts`):
  - Auto-detects SOH (`0x01`), pipe (`|`), or `^A` delimiters.
  - Exact byte-level `BodyLength (9=)` and modulo-256 `CheckSum (10=)` validation, plus one-click framing recalculation (`Fix 9= & 10=`).
  - Built-in FIX tag dictionary with enum decoding (`35=D`, `35=8`, `35=F`, `54=1/2`, `150=F`, `39=1`, etc.) and required header/trailer checks.
- **ISO 20022 XML Parser & Validator**:
  - Parses `pacs.008.001.xx` (FI-to-FI Customer Credit Transfer) and `pain.001.001.xx` (Customer Credit Transfer Initiation) using native `DOMParser`.
  - Validates XML well-formedness, `NbOfTxs` vs `<CdtTrfTxInf>` count, `CtrlSum` reconciliation, IBAN/BICFI/UETR patterns, and ISO 4217 `Ccy` attributes.
- **Built-in Sample Streams & Side-by-Side Diff**:
  - Includes `35=D` NewOrderSingle, `35=8` ExecutionReport, `35=F` OrderCancelRequest, `pacs.008`, and `pain.001`.
  - Side-by-side field/XPath diffing (`ADDED`, `REMOVED`, `CHANGED`, `UNCHANGED`).
- **Order-Lifecycle Sequence Diagram & LocalStorage History**:
  - Interactive SVG sequence diagram highlighting the active message type.
  - Persistent `localStorage` snapshot history.

## Development

```bash
npm install
npm run dev
npm run build
```
