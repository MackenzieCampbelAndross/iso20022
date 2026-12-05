export type ProtocolKind = 'FIX' | 'ISO20022' | 'UNKNOWN';
export type ValidationStatus = 'VALID' | 'WARN' | 'ERROR';

export interface ParsedField {
  index: number;
  key: string; // FIX tag number or XML XPath
  name: string;
  value: string;
  decodedValue?: string;
  description: string;
  section: 'Header' | 'Body' | 'Trailer' | 'GroupHeader' | 'Transaction' | 'Party' | 'Metadata';
  status: ValidationStatus;
  message?: string;
}

export interface ValidationCheck {
  id: string;
  label: string;
  status: ValidationStatus;
  expected?: string;
  actual?: string;
  detail: string;
}

export interface ParsedProtocolResult {
  protocol: ProtocolKind;
  version: string;
  messageTypeCode: string;
  messageTypeName: string;
  delimiter?: string;
  fields: ParsedField[];
  checks: ValidationCheck[];
  overallStatus: ValidationStatus;
  summary: {
    fieldCount: number;
    errorCount: number;
    warnCount: number;
    sender?: string;
    target?: string;
    msgId?: string;
    timestamp?: string;
  };
}

export interface SampleMessage {
  id: string;
  label: string;
  protocol: 'FIX' | 'ISO20022';
  badge: string;
  description: string;
  raw: string;
}

export interface DiffRow {
  key: string;
  name: string;
  leftValue: string | null;
  rightValue: string | null;
  leftDecoded?: string;
  rightDecoded?: string;
  status: 'UNCHANGED' | 'CHANGED' | 'ADDED' | 'REMOVED';
}

interface FixTagMeta {
  name: string;
  description: string;
  section: 'Header' | 'Body' | 'Trailer';
  type: 'STRING' | 'INT' | 'FLOAT' | 'CHAR' | 'UTCTIMESTAMP' | 'LENGTH' | 'CHECKSUM';
  enums?: Record<string, string>;
}

export const FIX_TAG_DICTIONARY: Record<string, FixTagMeta> = {
  '8': {
    name: 'BeginString',
    description: 'Identifies beginning of new message and protocol version.',
    section: 'Header',
    type: 'STRING',
    enums: {
      'FIX.4.2': 'FIX Protocol 4.2',
      'FIX.4.4': 'FIX Protocol 4.4',
      'FIXT.1.1': 'FIX Transport 1.1',
    },
  },
  '9': {
    name: 'BodyLength',
    description: 'Message length in bytes from after tag 9 delimiter up to tag 10 delimiter.',
    section: 'Header',
    type: 'LENGTH',
  },
  '10': {
    name: 'CheckSum',
    description: 'Three-byte simple checksum (sum of all bytes mod 256, zero-padded).',
    section: 'Trailer',
    type: 'CHECKSUM',
  },
  '11': {
    name: 'ClOrdID',
    description: 'Unique identifier for Order as assigned by the buy-side institution.',
    section: 'Body',
    type: 'STRING',
  },
  '14': {
    name: 'CumQty',
    description: 'Total quantity filled.',
    section: 'Body',
    type: 'FLOAT',
  },
  '15': {
    name: 'Currency',
    description: 'Identifies currency used for price (ISO 4217).',
    section: 'Body',
    type: 'STRING',
  },
  '17': {
    name: 'ExecID',
    description: 'Unique identifier of execution message as assigned by sell-side.',
    section: 'Body',
    type: 'STRING',
  },
  '18': {
    name: 'ExecInst',
    description: 'Instructions for order handling on exchange trading floor.',
    section: 'Body',
    type: 'STRING',
    enums: {
      '1': 'Not Held',
      '2': 'Work',
      'G': 'All or None (AON)',
      '6': 'Participate Do Not Initiate',
    },
  },
  '20': {
    name: 'ExecTransType',
    description: 'Identifies transaction type (FIX 4.2).',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '0': 'New',
      '1': 'Cancel',
      '2': 'Correct',
      '3': 'Status',
    },
  },
  '21': {
    name: 'HandlInst',
    description: 'Instructions for order handling on Broker trading floor.',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '1': 'Automated execution, private, no Broker intervention',
      '2': 'Automated execution, public, Broker intervention OK',
      '3': 'Manual order, best execution',
    },
  },
  '22': {
    name: 'SecurityIDSource',
    description: 'Identifies class or source of the SecurityID value.',
    section: 'Body',
    type: 'STRING',
    enums: {
      '1': 'CUSIP',
      '2': 'SEDOL',
      '4': 'ISIN',
      '5': 'RIC',
      '8': 'Exchange Symbol',
    },
  },
  '30': {
    name: 'LastMkt',
    description: 'Market of execution for last fill (MIC).',
    section: 'Body',
    type: 'STRING',
  },
  '31': {
    name: 'LastPx',
    description: 'Price of this (last) fill.',
    section: 'Body',
    type: 'FLOAT',
  },
  '32': {
    name: 'LastQty',
    description: 'Quantity bought/sold on this (last) fill.',
    section: 'Body',
    type: 'FLOAT',
  },
  '34': {
    name: 'MsgSeqNum',
    description: 'Integer message sequence number.',
    section: 'Header',
    type: 'INT',
  },
  '35': {
    name: 'MsgType',
    description: 'Defines message type.',
    section: 'Header',
    type: 'STRING',
    enums: {
      '0': 'Heartbeat',
      '1': 'TestRequest',
      '2': 'ResendRequest',
      '3': 'Reject',
      '4': 'SequenceReset',
      '5': 'Logout',
      '8': 'ExecutionReport',
      '9': 'OrderCancelReject',
      'A': 'Logon',
      'D': 'NewOrderSingle',
      'F': 'OrderCancelRequest',
      'G': 'OrderCancelReplaceRequest',
    },
  },
  '37': {
    name: 'OrderID',
    description: 'Unique identifier for Order as assigned by sell-side.',
    section: 'Body',
    type: 'STRING',
  },
  '38': {
    name: 'OrderQty',
    description: 'Quantity ordered.',
    section: 'Body',
    type: 'FLOAT',
  },
  '39': {
    name: 'OrdStatus',
    description: 'Identifies current status of order.',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '0': 'New',
      '1': 'Partially Filled',
      '2': 'Filled',
      '4': 'Canceled',
      '6': 'Pending Cancel',
      '8': 'Rejected',
      'A': 'Pending New',
    },
  },
  '40': {
    name: 'OrdType',
    description: 'Order type.',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '1': 'Market',
      '2': 'Limit',
      '3': 'Stop',
      '4': 'Stop Limit',
      'P': 'Pegged',
    },
  },
  '41': {
    name: 'OrigClOrdID',
    description: 'ClOrdID of the previous non-rejected order to cancel/replace.',
    section: 'Body',
    type: 'STRING',
  },
  '44': {
    name: 'Price',
    description: 'Price per unit of quantity (e.g. per share).',
    section: 'Body',
    type: 'FLOAT',
  },
  '48': {
    name: 'SecurityID',
    description: 'Security identifier value of SecurityIDSource type.',
    section: 'Body',
    type: 'STRING',
  },
  '49': {
    name: 'SenderCompID',
    description: 'Assigned value used to identify firm sending message.',
    section: 'Header',
    type: 'STRING',
  },
  '50': {
    name: 'SenderSubID',
    description: 'Assigned value used to identify specific message originator.',
    section: 'Header',
    type: 'STRING',
  },
  '52': {
    name: 'SendingTime',
    description: 'Time of message transmission (always expressed in UTC).',
    section: 'Header',
    type: 'UTCTIMESTAMP',
  },
  '54': {
    name: 'Side',
    description: 'Side of order.',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '1': 'Buy',
      '2': 'Sell',
      '5': 'Sell Short',
      '6': 'Sell Short Exempt',
    },
  },
  '55': {
    name: 'Symbol',
    description: 'Ticker symbol.',
    section: 'Body',
    type: 'STRING',
  },
  '56': {
    name: 'TargetCompID',
    description: 'Assigned value used to identify receiving firm.',
    section: 'Header',
    type: 'STRING',
  },
  '58': {
    name: 'Text',
    description: 'Free format text string.',
    section: 'Body',
    type: 'STRING',
  },
  '59': {
    name: 'TimeInForce',
    description: 'Specifies how long the order remains in effect.',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '0': 'Day',
      '1': 'Good Till Cancel (GTC)',
      '2': 'At the Opening (OPG)',
      '3': 'Immediate or Cancel (IOC)',
      '4': 'Fill or Kill (FOK)',
      '6': 'Good Till Date (GTD)',
    },
  },
  '60': {
    name: 'TransactTime',
    description: 'Time of execution/order creation (UTC).',
    section: 'Body',
    type: 'UTCTIMESTAMP',
  },
  '63': {
    name: 'SettlType',
    description: 'Indicates order settlement period.',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '0': 'Regular',
      '1': 'Cash',
      '2': 'Next Day (T+1)',
      '3': 'T+2',
    },
  },
  '100': {
    name: 'ExDestination',
    description: 'Execution destination as defined by institution when order is entered.',
    section: 'Body',
    type: 'STRING',
  },
  '150': {
    name: 'ExecType',
    description: 'Describes the specific ExecutionReport.',
    section: 'Body',
    type: 'CHAR',
    enums: {
      '0': 'New',
      '4': 'Canceled',
      '5': 'Replaced',
      '8': 'Rejected',
      'F': 'Trade (Partial Fill or Fill)',
      'I': 'Order Status',
    },
  },
  '151': {
    name: 'LeavesQty',
    description: 'Quantity open for further execution.',
    section: 'Body',
    type: 'FLOAT',
  },
  '167': {
    name: 'SecurityType',
    description: 'Indicates type of security.',
    section: 'Body',
    type: 'STRING',
    enums: {
      'CS': 'Common Stock',
      'CORP': 'Corporate Bond',
      'FUT': 'Future',
      'OPT': 'Option',
      'FXSPOT': 'FX Spot',
    },
  },
  '207': {
    name: 'SecurityExchange',
    description: 'Market used to help identify a security (MIC).',
    section: 'Body',
    type: 'STRING',
  },
};

export function detectProtocol(raw: string): ProtocolKind {
  const trimmed = raw.trim();
  if (!trimmed) return 'UNKNOWN';
  if (trimmed.startsWith('<')) return 'ISO20022';
  if (/^8=FIX/i.test(trimmed) || /\b35=[A-Z0-9]+\b/.test(trimmed)) return 'FIX';
  return 'UNKNOWN';
}

export function detectFixDelimiter(raw: string): string {
  if (raw.includes('\x01')) return '\x01';
  if (raw.includes('^A')) return '^A';
  if (raw.includes('|')) return '|';
  return '|';
}

/**
 * Normalizes a FIX message to SOH (\x01) bytes for exact BodyLength (9=) and CheckSum (10=) math.
 */
function toSohNormalized(raw: string, delimiter: string): string {
  const trimmed = raw.trim().replace(/\r?\n/g, '');
  if (delimiter === '\x01') return trimmed;
  return trimmed.split(delimiter).join('\x01');
}

export function computeFixFraming(raw: string): {
  bodyLength: number;
  checksum: string;
  normalizedSoh: string;
} {
  const delimiter = detectFixDelimiter(raw);
  const soh = toSohNormalized(raw, delimiter);
  const tokens = soh.split('\x01').filter((t) => t.length > 0);

  const bodyTokens = tokens.filter((t) => !t.startsWith('8=') && !t.startsWith('9=') && !t.startsWith('10='));
  const bodyStr = bodyTokens.length > 0 ? bodyTokens.join('\x01') + '\x01' : '';
  const bodyLength = new TextEncoder().encode(bodyStr).length;

  const beginToken = tokens.find((t) => t.startsWith('8=')) ?? '8=FIX.4.4';
  const preChecksum = `${beginToken}\x019=${bodyLength}\x01${bodyStr}`;
  const bytes = new TextEncoder().encode(preChecksum);
  let sum = 0;
  for (let i = 0; i < bytes.length; i++) {
    sum += bytes[i] ?? 0;
  }
  const checksum = String(sum % 256).padStart(3, '0');
  const normalizedSoh = `${preChecksum}10=${checksum}\x01`;

  return { bodyLength, checksum, normalizedSoh };
}

export function recalculateFixMessage(raw: string, targetDelimiter: '|' | '\x01' = '|'): string {
  const { normalizedSoh } = computeFixFraming(raw);
  if (targetDelimiter === '\x01') return normalizedSoh;
  return normalizedSoh.split('\x01').join('|');
}

function isValidUtcTimestamp(val: string): boolean {
  return /^\d{8}-\d{2}:\d{2}:\d{2}(\.\d{3,9})?$/.test(val);
}

export function parseFixMessage(raw: string): ParsedProtocolResult {
  const delimiter = detectFixDelimiter(raw);
  const trimmed = raw.trim().replace(/\r?\n/g, '');
  const rawTokens = trimmed.split(delimiter).filter((t) => t.length > 0);

  const fields: ParsedField[] = [];
  const checks: ValidationCheck[] = [];
  const tagMap = new Map<string, string>();

  rawTokens.forEach((token, idx) => {
    const eqIdx = token.indexOf('=');
    if (eqIdx === -1) {
      fields.push({
        index: idx + 1,
        key: 'MALFORMED',
        name: 'Malformed Token',
        value: token,
        description: 'Token does not follow tag=value syntax.',
        section: 'Body',
        status: 'ERROR',
        message: 'Missing "=" separator',
      });
      return;
    }

    const tag = token.slice(0, eqIdx).trim();
    const value = token.slice(eqIdx + 1);
    tagMap.set(tag, value);

    const meta = FIX_TAG_DICTIONARY[tag];
    const decodedValue = meta?.enums?.[value];
    let status: ValidationStatus = 'VALID';
    let message: string | undefined;

    if (!/^\d+$/.test(tag)) {
      status = 'ERROR';
      message = 'Tag must be numeric';
    } else if (!value) {
      status = 'ERROR';
      message = 'Empty tag value';
    } else if (meta) {
      if (meta.type === 'INT' && !/^-?\d+$/.test(value)) {
        status = 'ERROR';
        message = 'Expected integer value';
      } else if (meta.type === 'FLOAT' && !/^-?\d+(\.\d+)?$/.test(value)) {
        status = 'ERROR';
        message = 'Expected numeric/decimal value';
      } else if (meta.type === 'UTCTIMESTAMP' && !isValidUtcTimestamp(value)) {
        status = 'WARN';
        message = 'Expected YYYYMMDD-HH:MM:SS(.sss)';
      } else if (meta.enums && !decodedValue) {
        status = 'WARN';
        message = `Unrecognized enum value "${value}" for tag ${tag}`;
      }
    } else {
      status = 'WARN';
      message = 'Custom or extended FIX tag';
    }

    fields.push({
      index: idx + 1,
      key: tag,
      name: meta?.name ?? `Tag_${tag}`,
      value,
      decodedValue,
      description: meta?.description ?? 'User-defined or extended FIX field.',
      section: meta?.section ?? 'Body',
      status,
      message,
    });
  });

  // Exact BodyLength (9=) and CheckSum (10=) validation over raw SOH bytes
  const soh = toSohNormalized(raw, delimiter);
  const tag9Field = fields.find((f) => f.key === '9');
  const tag10Field = fields.find((f) => f.key === '10');

  const computed = computeFixFraming(raw);

  // Check 1: BeginString (8=) must be first
  const firstTag = fields[0]?.key;
  checks.push({
    id: 'fix-begin-string',
    label: 'BeginString (8=) Position',
    status: firstTag === '8' ? 'VALID' : 'ERROR',
    expected: 'Tag 8 first',
    actual: firstTag ? `Tag ${firstTag}` : 'None',
    detail: firstTag === '8' ? `Protocol ${tagMap.get('8')}` : 'Tag 8 (BeginString) must be the first field.',
  });

  // Check 2: BodyLength (9=)
  const idx9End = soh.indexOf('\x019=');
  const idx10Start = soh.lastIndexOf('\x0110=');
  let actualBodyBytes: number | null = null;
  if (idx9End !== -1 && idx10Start !== -1 && idx10Start > idx9End) {
    const after9Delim = soh.indexOf('\x01', idx9End + 1);
    if (after9Delim !== -1 && after9Delim <= idx10Start) {
      const slice = soh.slice(after9Delim + 1, idx10Start + 1);
      actualBodyBytes = new TextEncoder().encode(slice).length;
    }
  }
  const declaredLen = tag9Field ? Number(tag9Field.value) : NaN;
  const expectedLen = actualBodyBytes ?? computed.bodyLength;
  const lenMatches = tag9Field !== undefined && !Number.isNaN(declaredLen) && declaredLen === expectedLen;

  if (tag9Field) {
    if (!lenMatches) {
      tag9Field.status = 'ERROR';
      tag9Field.message = `Expected ${expectedLen} bytes, got ${tag9Field.value}`;
    }
  }

  checks.push({
    id: 'fix-body-length',
    label: 'BodyLength (9=) Byte Count',
    status: lenMatches ? 'VALID' : 'ERROR',
    expected: `${expectedLen}`,
    actual: tag9Field?.value ?? 'Missing',
    detail: lenMatches
      ? `Exact match (${expectedLen} bytes between 9= and 10=).`
      : `BodyLength mismatch: declared ${tag9Field?.value ?? 'missing'}, computed ${expectedLen} bytes.`,
  });

  // Check 3: CheckSum (10=)
  let actualChecksum = computed.checksum;
  if (idx10Start !== -1) {
    const pre10 = soh.slice(0, idx10Start + 1);
    const bytes = new TextEncoder().encode(pre10);
    let sum = 0;
    for (let i = 0; i < bytes.length; i++) sum += bytes[i] ?? 0;
    actualChecksum = String(sum % 256).padStart(3, '0');
  }
  const lastTag = fields[fields.length - 1]?.key;
  const checksumMatches =
    tag10Field !== undefined &&
    /^\d{3}$/.test(tag10Field.value) &&
    tag10Field.value === actualChecksum &&
    lastTag === '10';

  if (tag10Field) {
    if (tag10Field.value !== actualChecksum) {
      tag10Field.status = 'ERROR';
      tag10Field.message = `Expected ${actualChecksum}, got ${tag10Field.value}`;
    } else if (lastTag !== '10') {
      tag10Field.status = 'ERROR';
      tag10Field.message = 'Tag 10 must be the final tag';
    }
  }

  checks.push({
    id: 'fix-checksum',
    label: 'CheckSum (10=) Modulo-256',
    status: checksumMatches ? 'VALID' : 'ERROR',
    expected: actualChecksum,
    actual: tag10Field?.value ?? 'Missing',
    detail: checksumMatches
      ? `Checksum 10=${actualChecksum} verified over ${soh.length} framing bytes.`
      : `Checksum mismatch: declared ${tag10Field?.value ?? 'missing'}, computed ${actualChecksum}.`,
  });

  // Check 4: Mandatory Standard Header fields
  const mandatoryTags = ['8', '9', '35', '49', '56', '34', '52', '10'];
  const missingTags = mandatoryTags.filter((t) => !tagMap.has(t));
  checks.push({
    id: 'fix-mandatory-headers',
    label: 'Standard Header & Trailer Tags',
    status: missingTags.length === 0 ? 'VALID' : 'ERROR',
    expected: mandatoryTags.join(', '),
    actual: missingTags.length === 0 ? 'All present' : `Missing: ${missingTags.join(', ')}`,
    detail:
      missingTags.length === 0
        ? 'All required FIX session header and trailer tags are present.'
        : `Missing required FIX tags: ${missingTags.join(', ')}.`,
  });

  const errorCount = fields.filter((f) => f.status === 'ERROR').length + checks.filter((c) => c.status === 'ERROR').length;
  const warnCount = fields.filter((f) => f.status === 'WARN').length + checks.filter((c) => c.status === 'WARN').length;

  const msgType = tagMap.get('35') ?? '?';
  const msgTypeName = FIX_TAG_DICTIONARY['35']?.enums?.[msgType] ?? `MsgType(${msgType})`;

  return {
    protocol: 'FIX',
    version: tagMap.get('8') ?? 'FIX.4.4',
    messageTypeCode: msgType,
    messageTypeName: msgTypeName,
    delimiter: delimiter === '\x01' ? 'SOH (0x01)' : delimiter,
    fields,
    checks,
    overallStatus: errorCount > 0 ? 'ERROR' : warnCount > 0 ? 'WARN' : 'VALID',
    summary: {
      fieldCount: fields.length,
      errorCount,
      warnCount,
      sender: tagMap.get('49'),
      target: tagMap.get('56'),
      msgId: tagMap.get('11') ?? tagMap.get('37') ?? tagMap.get('34'),
      timestamp: tagMap.get('52'),
    },
  };
}

const ISO_TAG_DESCRIPTIONS: Record<
  string,
  { name: string; desc: string; section: ParsedField['section'] }
> = {
  MsgId: { name: 'Message Identification', desc: 'Point-to-point unique message identifier.', section: 'GroupHeader' },
  CreDtTm: { name: 'Creation Date Time', desc: 'ISO 8601 date/time when message was created.', section: 'GroupHeader' },
  NbOfTxs: { name: 'Number of Transactions', desc: 'Total count of individual credit transfer instructions.', section: 'GroupHeader' },
  CtrlSum: { name: 'Control Sum', desc: 'Total of all individual amounts included in the message.', section: 'GroupHeader' },
  SttlmMtd: { name: 'Settlement Method', desc: 'Method used to settle the payment instruction (e.g. INDA, INGA, CLRG).', section: 'GroupHeader' },
  InstrId: { name: 'Instruction ID', desc: 'Unique identification assigned by instructing party.', section: 'Transaction' },
  EndToEndId: { name: 'End-to-End ID', desc: 'Unique identification passed unchanged throughout the payment chain.', section: 'Transaction' },
  UETR: { name: 'Unique End-to-End Transaction Ref', desc: 'UUIDv4 tracking reference across SWIFT gpi / ISO 20022 rails.', section: 'Transaction' },
  TxId: { name: 'Transaction ID', desc: 'Unique identification assigned by the first instructing agent.', section: 'Transaction' },
  IntrBkSttlmAmt: { name: 'Interbank Settlement Amount', desc: 'Amount of money moved between instructing and instructed agents.', section: 'Transaction' },
  InstdAmt: { name: 'Instructed Amount', desc: 'Amount of money to be moved between debtor and creditor.', section: 'Transaction' },
  IntrBkSttlmDt: { name: 'Interbank Settlement Date', desc: 'Date on which the amount is available to the agent.', section: 'Transaction' },
  ReqdExctnDt: { name: 'Requested Execution Date', desc: 'Date at which the initiating party requests the payment to be processed.', section: 'Transaction' },
  ChrgBr: { name: 'Charge Bearer', desc: 'Specifies which party bears the charges (DEBT, CRED, SHAR, SLEV).', section: 'Transaction' },
  Nm: { name: 'Party Name', desc: 'Legal or common name of the party or financial institution.', section: 'Party' },
  IBAN: { name: 'IBAN', desc: 'International Bank Account Number (ISO 13616).', section: 'Party' },
  BICFI: { name: 'BICFI', desc: 'Bank Identifier Code for Financial Institutions (ISO 9362).', section: 'Party' },
  Ustrd: { name: 'Unstructured Remittance Info', desc: 'Free-text remittance reference.', section: 'Transaction' },
  PmtInfId: { name: 'Payment Information ID', desc: 'Unique identification of the payment information block.', section: 'GroupHeader' },
  PmtMtd: { name: 'Payment Method', desc: 'Means of payment used to move funds (TRF, CHK).', section: 'GroupHeader' },
};

function validateIsoValue(localName: string, value: string, attrs: Record<string, string>): {
  status: ValidationStatus;
  message?: string;
} {
  if (!value.trim()) {
    return { status: 'ERROR', message: 'Empty element value' };
  }
  if (localName === 'IBAN' && !/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(value.replace(/\s+/g, ''))) {
    return { status: 'WARN', message: 'IBAN format does not match ISO 13616 pattern' };
  }
  if (localName === 'BICFI' && !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(value)) {
    return { status: 'WARN', message: 'BICFI must be 8 or 11 alphanumeric characters' };
  }
  if (localName === 'UETR' && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    return { status: 'WARN', message: 'UETR should be a valid UUIDv4' };
  }
  if ((localName === 'IntrBkSttlmAmt' || localName === 'InstdAmt') && (!attrs.Ccy || !/^[A-Z]{3}$/.test(attrs.Ccy))) {
    return { status: 'ERROR', message: 'Missing or invalid ISO 4217 Ccy attribute' };
  }
  if (localName === 'CreDtTm' && Number.isNaN(Date.parse(value))) {
    return { status: 'WARN', message: 'Invalid ISO 8601 timestamp' };
  }
  return { status: 'VALID' };
}

export function parseIso20022Message(raw: string): ParsedProtocolResult {
  const parser = new DOMParser();
  const doc = parser.parseFromString(raw.trim(), 'application/xml');
  const parseError = doc.querySelector('parsererror');

  if (parseError) {
    return {
      protocol: 'ISO20022',
      version: 'Unknown',
      messageTypeCode: 'XML_ERROR',
      messageTypeName: 'Malformed XML Document',
      fields: [
        {
          index: 1,
          key: '/Document',
          name: 'XML Parser Error',
          value: parseError.textContent?.trim() ?? 'Invalid XML',
          description: 'XML failed well-formedness validation.',
          section: 'Metadata',
          status: 'ERROR',
          message: 'Fix XML syntax errors',
        },
      ],
      checks: [
        {
          id: 'iso-xml-wellformed',
          label: 'XML Well-Formedness',
          status: 'ERROR',
          detail: parseError.textContent?.trim() ?? 'XML parsing error.',
        },
      ],
      overallStatus: 'ERROR',
      summary: { fieldCount: 0, errorCount: 1, warnCount: 0 },
    };
  }

  const root = doc.documentElement;
  const ns = root.getAttribute('xmlns') ?? '';
  let msgTypeCode = 'unknown';
  let msgTypeName = 'ISO 20022 XML Message';
  let version = 'ISO 20022';

  const nsMatch = ns.match(/(pacs\.\d{3}\.\d{3}\.\d{2}|pain\.\d{3}\.\d{3}\.\d{2}|camt\.\d{3}\.\d{3}\.\d{2})/);
  if (nsMatch?.[1]) {
    msgTypeCode = nsMatch[1];
    version = nsMatch[1];
  } else if (root.getElementsByTagName('FIToFICstmrCdtTrf').length > 0) {
    msgTypeCode = 'pacs.008';
  } else if (root.getElementsByTagName('CstmrCdtTrfInitn').length > 0) {
    msgTypeCode = 'pain.001';
  }

  if (msgTypeCode.startsWith('pacs.008')) {
    msgTypeName = 'FI-to-FI Customer Credit Transfer';
  } else if (msgTypeCode.startsWith('pain.001')) {
    msgTypeName = 'Customer Credit Transfer Initiation';
  } else if (msgTypeCode.startsWith('camt.053')) {
    msgTypeName = 'Bank-to-Customer Statement';
  }

  const fields: ParsedField[] = [];
  let fieldIndex = 1;

  function walk(node: Element, path: string) {
    const children = Array.from(node.children);
    const localName = node.localName;
    const nextPath = `${path}/${localName}`;

    if (children.length === 0) {
      const textVal = (node.textContent ?? '').trim();
      const attrs: Record<string, string> = {};
      for (const attr of Array.from(node.attributes)) {
        attrs[attr.name] = attr.value;
      }
      const attrSuffix = Object.entries(attrs)
        .map(([k, v]) => `@${k}=${v}`)
        .join(', ');
      const meta = ISO_TAG_DESCRIPTIONS[localName];
      const check = validateIsoValue(localName, textVal, attrs);

      let section: ParsedField['section'] = meta?.section ?? 'Transaction';
      if (nextPath.includes('GrpHdr')) section = 'GroupHeader';
      else if (nextPath.includes('Dbtr') || nextPath.includes('Cdtr') || nextPath.includes('InstgAgt') || nextPath.includes('InstdAgt')) {
        section = 'Party';
      }

      fields.push({
        index: fieldIndex++,
        key: nextPath,
        name: meta?.name ?? localName,
        value: attrSuffix ? `${textVal} (${attrSuffix})` : textVal,
        decodedValue: attrs.Ccy ? `${textVal} ${attrs.Ccy}` : undefined,
        description: meta?.desc ?? `ISO 20022 element <${localName}>`,
        section,
        status: check.status,
        message: check.message,
      });
    } else {
      for (const child of children) {
        walk(child, nextPath);
      }
    }
  }

  walk(root, '');

  const checks: ValidationCheck[] = [];
  checks.push({
    id: 'iso-xml-wellformed',
    label: 'XML Well-Formedness & Schema Namespace',
    status: msgTypeCode !== 'unknown' ? 'VALID' : 'WARN',
    expected: 'pacs.008 or pain.001 namespace',
    actual: msgTypeCode,
    detail: ns ? `Namespace: ${ns}` : 'No xmlns attribute found on <Document>.',
  });

  // Check NbOfTxs vs actual CdtTrfTxInf count
  const nbOfTxsEl = root.getElementsByTagName('NbOfTxs')[0];
  const txNodes = Array.from(root.getElementsByTagName('CdtTrfTxInf'));
  const declaredTxCount = nbOfTxsEl ? Number(nbOfTxsEl.textContent?.trim()) : NaN;
  const txCountMatch = !Number.isNaN(declaredTxCount) && declaredTxCount === txNodes.length;

  checks.push({
    id: 'iso-tx-count',
    label: 'NbOfTxs vs CdtTrfTxInf Count',
    status: txCountMatch ? 'VALID' : 'ERROR',
    expected: `${txNodes.length}`,
    actual: nbOfTxsEl?.textContent?.trim() ?? 'Missing',
    detail: txCountMatch
      ? `Verified ${txNodes.length} credit transfer instruction(s).`
      : `NbOfTxs (${nbOfTxsEl?.textContent ?? 'missing'}) does not match <CdtTrfTxInf> count (${txNodes.length}).`,
  });

  // Check CtrlSum if present
  const ctrlSumEl = root.getElementsByTagName('CtrlSum')[0];
  const amtTag = msgTypeCode.startsWith('pacs.008') ? 'IntrBkSttlmAmt' : 'InstdAmt';
  const amtNodes = Array.from(root.getElementsByTagName(amtTag));
  const computedSum = amtNodes.reduce((acc, el) => acc + (parseFloat(el.textContent ?? '0') || 0), 0);

  if (ctrlSumEl) {
    const declaredSum = parseFloat(ctrlSumEl.textContent ?? 'NaN');
    const sumMatch = !Number.isNaN(declaredSum) && Math.abs(declaredSum - computedSum) < 0.005;
    checks.push({
      id: 'iso-ctrl-sum',
      label: 'CtrlSum Reconciliation',
      status: sumMatch ? 'VALID' : 'ERROR',
      expected: computedSum.toFixed(2),
      actual: ctrlSumEl.textContent?.trim() ?? 'Missing',
      detail: sumMatch
        ? `Control sum ${declaredSum.toFixed(2)} reconciles across ${amtNodes.length} amount(s).`
        : `Control sum mismatch: declared ${ctrlSumEl.textContent}, computed ${computedSum.toFixed(2)}.`,
    });
  }

  // Mandatory Group Header & EndToEndId
  const msgId = root.getElementsByTagName('MsgId')[0]?.textContent?.trim();
  const creDtTm = root.getElementsByTagName('CreDtTm')[0]?.textContent?.trim();
  const endToEndIds = Array.from(root.getElementsByTagName('EndToEndId'));
  const hasMandatory = Boolean(msgId && creDtTm && endToEndIds.length === txNodes.length && txNodes.length > 0);
  checks.push({
    id: 'iso-mandatory',
    label: 'Mandatory ISO 20022 Elements',
    status: hasMandatory ? 'VALID' : 'ERROR',
    expected: 'MsgId, CreDtTm, EndToEndId per tx',
    actual: hasMandatory ? 'All present' : 'Missing required fields',
    detail: hasMandatory
      ? `MsgId ${msgId} with ${endToEndIds.length} EndToEndId(s).`
      : 'Ensure MsgId, CreDtTm, and at least one CdtTrfTxInf/PmtId/EndToEndId exist.',
  });

  const errorCount = fields.filter((f) => f.status === 'ERROR').length + checks.filter((c) => c.status === 'ERROR').length;
  const warnCount = fields.filter((f) => f.status === 'WARN').length + checks.filter((c) => c.status === 'WARN').length;

  const sender =
    root.getElementsByTagName('Dbtr')[0]?.getElementsByTagName('Nm')[0]?.textContent?.trim() ??
    root.getElementsByTagName('InstgAgt')[0]?.getElementsByTagName('BICFI')[0]?.textContent?.trim();
  const target =
    root.getElementsByTagName('Cdtr')[0]?.getElementsByTagName('Nm')[0]?.textContent?.trim() ??
    root.getElementsByTagName('InstdAgt')[0]?.getElementsByTagName('BICFI')[0]?.textContent?.trim();

  return {
    protocol: 'ISO20022',
    version,
    messageTypeCode: msgTypeCode,
    messageTypeName: msgTypeName,
    fields,
    checks,
    overallStatus: errorCount > 0 ? 'ERROR' : warnCount > 0 ? 'WARN' : 'VALID',
    summary: {
      fieldCount: fields.length,
      errorCount,
      warnCount,
      sender,
      target,
      msgId,
      timestamp: creDtTm,
    },
  };
}

export function parseProtocolMessage(raw: string): ParsedProtocolResult {
  const kind = detectProtocol(raw);
  if (kind === 'FIX') return parseFixMessage(raw);
  if (kind === 'ISO20022') return parseIso20022Message(raw);

  return {
    protocol: 'UNKNOWN',
    version: '-',
    messageTypeCode: '-',
    messageTypeName: 'Unrecognized Payload',
    fields: [],
    checks: [
      {
        id: 'unknown-protocol',
        label: 'Protocol Detection',
        status: 'ERROR',
        detail: 'Could not detect FIX (8=FIX...) or ISO 20022 (<Document...>) framing.',
      },
    ],
    overallStatus: 'ERROR',
    summary: { fieldCount: 0, errorCount: 1, warnCount: 0 },
  };
}

export function diffProtocolMessages(leftRaw: string, rightRaw: string): DiffRow[] {
  const left = parseProtocolMessage(leftRaw);
  const right = parseProtocolMessage(rightRaw);

  const leftMap = new Map<string, ParsedField>();
  const rightMap = new Map<string, ParsedField>();
  const leftCounts = new Map<string, number>();
  const rightCounts = new Map<string, number>();

  for (const f of left.fields) {
    const count = (leftCounts.get(f.key) ?? 0) + 1;
    leftCounts.set(f.key, count);
    const uniqueKey = count > 1 ? `${f.key}#${count}` : f.key;
    leftMap.set(uniqueKey, f);
  }

  for (const f of right.fields) {
    const count = (rightCounts.get(f.key) ?? 0) + 1;
    rightCounts.set(f.key, count);
    const uniqueKey = count > 1 ? `${f.key}#${count}` : f.key;
    rightMap.set(uniqueKey, f);
  }

  const orderedKeys: string[] = [];
  const seen = new Set<string>();
  for (const k of leftMap.keys()) {
    orderedKeys.push(k);
    seen.add(k);
  }
  for (const k of rightMap.keys()) {
    if (!seen.has(k)) {
      orderedKeys.push(k);
      seen.add(k);
    }
  }

  return orderedKeys.map((k) => {
    const l = leftMap.get(k);
    const r = rightMap.get(k);
    let status: DiffRow['status'] = 'UNCHANGED';
    if (!l && r) status = 'ADDED';
    else if (l && !r) status = 'REMOVED';
    else if (l && r && l.value !== r.value) status = 'CHANGED';

    return {
      key: k,
      name: r?.name ?? l?.name ?? k,
      leftValue: l?.value ?? null,
      rightValue: r?.value ?? null,
      leftDecoded: l?.decodedValue,
      rightDecoded: r?.decodedValue,
      status,
    };
  });
}

// Built-in sample streams with exact recalculated FIX framing
const RAW_FIX_NOS = recalculateFixMessage(
  '8=FIX.4.4|9=0|35=D|49=ALPHABUY|56=NYMEX_GW|34=1042|52=20261205-14:30:01.125|11=ORD-2026-8841|21=1|55=AAPL|48=US0378331005|22=4|54=1|60=20261205-14:30:01.120|38=2500|40=2|44=228.45|59=0|15=USD|100=XNAS|10=000|',
  '|'
);

const RAW_FIX_EXEC = recalculateFixMessage(
  '8=FIX.4.4|9=0|35=8|49=NYMEX_GW|56=ALPHABUY|34=5819|52=20261205-14:30:01.148|37=EX-991042|11=ORD-2026-8841|17=TRD-77412|150=F|39=1|55=AAPL|54=1|38=2500|32=1000|31=228.44|14=1000|151=1500|30=XNAS|60=20261205-14:30:01.145|15=USD|10=000|',
  '|'
);

const RAW_FIX_CANCEL = recalculateFixMessage(
  '8=FIX.4.2|9=0|35=F|49=ALPHABUY|56=NYMEX_GW|34=1043|52=20261205-14:30:05.410|41=ORD-2026-8841|11=CXL-2026-8842|55=AAPL|54=1|38=2500|60=20261205-14:30:05.405|58=Cancel remaining 1500 shares|10=000|',
  '|'
);

const RAW_ISO_PACS008 = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>PACS008-20261205-00194</MsgId>
      <CreDtTm>2026-12-05T14:32:10Z</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <CtrlSum>125000.00</CtrlSum>
      <SttlmInf>
        <SttlmMtd>CLRG</SttlmMtd>
      </SttlmInf>
    </GrpHdr>
    <CdtTrfTxInf>
      <PmtId>
        <InstrId>INSTR-99281</InstrId>
        <EndToEndId>E2E-INV-2026-441</EndToEndId>
        <UETR>9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d</UETR>
      </PmtId>
      <IntrBkSttlmAmt Ccy="EUR">125000.00</IntrBkSttlmAmt>
      <IntrBkSttlmDt>2026-12-05</IntrBkSttlmDt>
      <ChrgBr>SHAR</ChrgBr>
      <InstgAgt>
        <FinInstnId>
          <BICFI>DEUTDEFFXXX</BICFI>
        </FinInstnId>
      </InstgAgt>
      <InstdAgt>
        <FinInstnId>
          <BICFI>BNPAFRPPXXX</BICFI>
        </FinInstnId>
      </InstdAgt>
      <Dbtr>
        <Nm>Meridian Capital GmbH</Nm>
      </Dbtr>
      <DbtrAcct>
        <Id>
          <IBAN>DE89370400440532013000</IBAN>
        </Id>
      </DbtrAcct>
      <Cdtr>
        <Nm>Vanguard Logistics SAS</Nm>
      </Cdtr>
      <CdtrAcct>
        <Id>
          <IBAN>FR7630006000011234567890189</IBAN>
        </Id>
      </CdtrAcct>
      <RmtInf>
        <Ustrd>Settlement Invoice INV-2026-441</Ustrd>
      </RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`;

const RAW_ISO_PAIN001 = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>PAIN001-20261205-8821</MsgId>
      <CreDtTm>2026-12-05T09:15:00Z</CreDtTm>
      <NbOfTxs>2</NbOfTxs>
      <CtrlSum>48500.50</CtrlSum>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>BATCH-PAYROLL-DEC</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <ReqdExctnDt>
        <Dt>2026-12-05</Dt>
      </ReqdExctnDt>
      <Dbtr>
        <Nm>Northstar Treasury Corp</Nm>
      </Dbtr>
      <DbtrAcct>
        <Id>
          <IBAN>GB29NWBK60161331926819</IBAN>
        </Id>
      </DbtrAcct>
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>E2E-SUPPLIER-01</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="USD">32000.00</InstdAmt>
        </Amt>
        <CdtrAgt>
          <FinInstnId>
            <BICFI>CHASUS33XXX</BICFI>
          </FinInstnId>
        </CdtrAgt>
        <Cdtr>
          <Nm>Apex Cloud Infrastructure Inc</Nm>
        </Cdtr>
        <RmtInf>
          <Ustrd>Q4 Compute Cluster Lease</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>E2E-SUPPLIER-02</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="USD">16500.50</InstdAmt>
        </Amt>
        <CdtrAgt>
          <FinInstnId>
            <BICFI>CITIUS33XXX</BICFI>
          </FinInstnId>
        </CdtrAgt>
        <Cdtr>
          <Nm>Helios Market Data Ltd</Nm>
        </Cdtr>
        <RmtInf>
          <Ustrd>Consolidated Feed License</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`;

export const SAMPLE_MESSAGES: SampleMessage[] = [
  {
    id: 'fix-nos',
    label: 'FIX 4.4 NewOrderSingle',
    protocol: 'FIX',
    badge: '35=D',
    description: 'Buy-side limit order for 2,500 AAPL @ $228.45',
    raw: RAW_FIX_NOS,
  },
  {
    id: 'fix-exec',
    label: 'FIX 4.4 ExecutionReport',
    protocol: 'FIX',
    badge: '35=8',
    description: 'Partial fill of 1,000 AAPL @ $228.44 (1,500 leaves)',
    raw: RAW_FIX_EXEC,
  },
  {
    id: 'fix-cancel',
    label: 'FIX 4.2 OrderCancelRequest',
    protocol: 'FIX',
    badge: '35=F',
    description: 'Cancel request referencing OrigClOrdID ORD-2026-8841',
    raw: RAW_FIX_CANCEL,
  },
  {
    id: 'iso-pacs008',
    label: 'ISO 20022 pacs.008',
    protocol: 'ISO20022',
    badge: 'pacs.008',
    description: 'FI-to-FI Customer Credit Transfer (€125,000.00)',
    raw: RAW_ISO_PACS008,
  },
  {
    id: 'iso-pain001',
    label: 'ISO 20022 pain.001',
    protocol: 'ISO20022',
    badge: 'pain.001',
    description: 'Customer Credit Transfer Initiation (2 txs, $48,500.50)',
    raw: RAW_ISO_PAIN001,
  },
];
