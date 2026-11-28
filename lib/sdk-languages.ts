import type { CodeUsageGenerator } from 'fumadocs-openapi/requests/generators';
import {
  methodDoc,
  methodExplanation,
  pascal,
  queryTypeName,
  snake,
  snakeKey,
  type SdkSampleLanguage,
} from './sdk-method-docs';
import {
  sdkClientEnvironment,
  sdkQueryTypes,
  usesCheckoutConfirmationKey,
  type SdkOperation,
  type SdkQueryType,
} from './sdk-operations';

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STRING_PATH = new Set(['iccid', 'publicId']);

type EncodedPath = Record<string, { value: string }>;
type EncodedQuery = Record<string, { values: string[] }>;
type EncodedHeader = Record<string, { value: string }>;

export interface ParsedSdkRequest {
  operation: SdkOperation;
  pathValues: Record<string, string>;
  query: Record<string, unknown>;
  body: unknown;
  includeQuery: boolean;
  includeBody: boolean;
  idempotencyKey: string | undefined;
}

export function requestPathname(url: string): string {
  try {
    return new URL(url, 'https://api.sandbox.openroam.com').pathname;
  } catch {
    const [path] = url.split('?');
    return path ?? url;
  }
}

export function rewriteSampleUrl(url: string, host: string): string {
  try {
    const parsed = new URL(url, host);
    const next = new URL(host);
    next.pathname = parsed.pathname;
    next.search = parsed.search;
    next.hash = parsed.hash;
    return next.toString();
  } catch {
    return url;
  }
}

export function coerceQueryValue(raw: string, type: SdkQueryType | undefined): unknown {
  if (type === 'boolean') {
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return raw;
  }
  if (type === 'integer' || type === 'number') {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : raw;
  }
  return raw;
}

export function queryObject(query: EncodedQuery, operationId: string): Record<string, unknown> {
  const types = sdkQueryTypes[operationId] ?? {};
  const result: Record<string, unknown> = {};
  for (const [name, encoded] of Object.entries(query)) {
    const values = encoded.values;
    if (values.length === 0) continue;
    const type = types[name];
    if (type === 'string[]') {
      result[name] = values.map((value) => coerceQueryValue(value, 'string'));
      continue;
    }
    result[name] =
      values.length === 1 ? coerceQueryValue(values[0] ?? '', type) : values.map((value) => coerceQueryValue(value, type));
  }
  return result;
}

export function headerValue(header: EncodedHeader, name: string): string | undefined {
  const wanted = name.toLowerCase();
  for (const [key, encoded] of Object.entries(header)) {
    if (key.toLowerCase() === wanted) {
      const value = encoded.value;
      return value === '' ? undefined : value;
    }
  }
  return undefined;
}

export function pathValuesFromData(path: EncodedPath, fallback: Record<string, string>): Record<string, string> {
  const values = { ...fallback };
  for (const [name, encoded] of Object.entries(path)) {
    if (encoded.value !== '') values[name] = encoded.value;
  }
  return values;
}

export function parseSdkRequest(
  data: { method: string; url: string; path?: unknown; query?: unknown; header?: unknown; body?: unknown },
  matched: { operation: SdkOperation; pathValues: Record<string, string> },
): ParsedSdkRequest {
  const { operation } = matched;
  const pathValues = pathValuesFromData((data.path ?? {}) as EncodedPath, matched.pathValues);
  const query = queryObject((data.query ?? {}) as EncodedQuery, operation.operationId);
  const includeQuery =
    operation.query === 'required' || (operation.query === 'optional' && Object.keys(query).length > 0);
  const includeBody =
    operation.body === 'required' || (operation.body === 'optional' && data.body !== undefined && data.body !== null);
  const idempotencyKey = operation.idempotency
    ? headerValue((data.header ?? {}) as EncodedHeader, 'Idempotency-Key')
    : undefined;
  return {
    operation,
    pathValues,
    query,
    body: data.body ?? {},
    includeQuery,
    includeBody,
    idempotencyKey,
  };
}

function apiKeyExpr(language: SdkSampleLanguage, operation: SdkOperation): string {
  const confirmation = usesCheckoutConfirmationKey(operation);
  switch (language) {
    case 'ts':
      return confirmation
        ? 'process.env.OPENROAM_CHECKOUT_CONFIRMATION_KEY'
        : 'process.env.OPENROAM_API_KEY';
    case 'python':
      return confirmation
        ? 'os.environ["OPENROAM_CHECKOUT_CONFIRMATION_KEY"]'
        : 'os.environ["OPENROAM_API_KEY"]';
    case 'go':
      return confirmation
        ? 'os.Getenv("OPENROAM_CHECKOUT_CONFIRMATION_KEY")'
        : 'os.Getenv("OPENROAM_API_KEY")';
    case 'php':
      return confirmation
        ? "getenv('OPENROAM_CHECKOUT_CONFIRMATION_KEY')"
        : "getenv('OPENROAM_API_KEY')";
    case 'java':
      return confirmation
        ? 'System.getenv("OPENROAM_CHECKOUT_CONFIRMATION_KEY")'
        : 'System.getenv("OPENROAM_API_KEY")';
    case 'csharp':
      return confirmation
        ? 'Environment.GetEnvironmentVariable("OPENROAM_CHECKOUT_CONFIRMATION_KEY")'
        : 'Environment.GetEnvironmentVariable("OPENROAM_API_KEY")';
    case 'dart':
      return confirmation
        ? "Platform.environment['OPENROAM_CHECKOUT_CONFIRMATION_KEY']!"
        : "Platform.environment['OPENROAM_API_KEY']!";
    case 'ruby':
      return confirmation
        ? "ENV.fetch('OPENROAM_CHECKOUT_CONFIRMATION_KEY')"
        : "ENV.fetch('OPENROAM_API_KEY')";
    default: {
      const exhaustive: never = language;
      return exhaustive;
    }
  }
}

export function clientSetup(language: SdkSampleLanguage, operation: SdkOperation): string {
  const environment = sdkClientEnvironment(operation);
  const key = apiKeyExpr(language, operation);
  switch (language) {
    case 'ts':
      return `import { OpenRoam } from '@openroam/sdk';

const openroam = new OpenRoam({
  apiKey: ${key},
  environment: '${environment}',
});`;
    case 'python':
      return `import os
from openroam import OpenRoam

openroam = OpenRoam(${key}, environment="${environment}")`;
    case 'go': {
      const envConst = environment === 'sandbox' ? 'openroam.Sandbox' : 'openroam.Production';
      return `import (
	"context"
	"os"

	openroam "github.com/OpenRoamHQ/openroam-go"
)

client, err := openroam.New(${key}, openroam.WithEnvironment(${envConst}))
if err != nil {
	return err
}
ctx := context.Background()`;
    }
    case 'php':
      return `<?php
use OpenRoam\\OpenRoam;

$openroam = new OpenRoam([
    'apiKey' => ${key},
    'environment' => '${environment}',
]);`;
    case 'java': {
      const envConst = environment === 'sandbox' ? 'SANDBOX' : 'PRODUCTION';
      return `import com.openroam.sdk.*;
import com.openroam.sdk.model.*;
import java.util.List;

OpenRoam openroam = OpenRoam.builder()
    .apiKey(${key})
    .environment(OpenRoam.Environment.${envConst})
    .build();`;
    }
    case 'csharp': {
      const envConst = environment === 'sandbox' ? 'Sandbox' : 'Production';
      return `using OpenRoam;
using OpenRoam.Model;

using var openroam = new OpenRoamClient(new OpenRoamOptions
{
    ApiKey = ${key},
    Environment = OpenRoamEnvironment.${envConst},
});`;
    }
    case 'dart': {
      const envConst = environment === 'sandbox' ? 'sandbox' : 'production';
      return `import 'dart:io';
import 'package:openroam/openroam.dart';

final openroam = OpenRoam(
  ${key},
  environment: OpenRoamEnvironment.${envConst},
);`;
    }
    case 'ruby':
      return `require 'openroam'

openroam = OpenRoam::Client.new(
  api_key: ${key},
  environment: :${environment},
)`;
    default: {
      const exhaustive: never = language;
      return exhaustive;
    }
  }
}

function comment(language: SdkSampleLanguage, text: string): string {
  switch (language) {
    case 'python':
    case 'ruby':
      return `# ${text}`;
    default:
      return `// ${text}`;
  }
}

function toTsLiteral(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => `${inner}${toTsLiteral(item, indent + 1)}`);
    return `[\n${items.join(',\n')},\n${pad}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return '{}';
    const fields = entries.map(([key, item]) => {
      const name = IDENT.test(key) ? key : JSON.stringify(key);
      return `${inner}${name}: ${toTsLiteral(item, indent + 1)}`;
    });
    return `{\n${fields.join(',\n')},\n${pad}}`;
  }
  return 'undefined';
}

function toPythonLiteral(value: unknown, indent = 0): string {
  const pad = '    '.repeat(indent);
  const inner = '    '.repeat(indent + 1);
  if (value === null) return 'None';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => `${inner}${toPythonLiteral(item, indent + 1)}`);
    return `[\n${items.join(',\n')},\n${pad}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return '{}';
    const fields = entries.map(
      ([key, item]) => `${inner}${JSON.stringify(key)}: ${toPythonLiteral(item, indent + 1)}`,
    );
    return `{\n${fields.join(',\n')},\n${pad}}`;
  }
  return 'None';
}

function toPhpLiteral(value: unknown, indent = 0): string {
  const pad = '    '.repeat(indent);
  const inner = '    '.repeat(indent + 1);
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value).replaceAll('"', "'");
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => `${inner}${toPhpLiteral(item, indent + 1)}`);
    return `[\n${items.join(',\n')},\n${pad}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return '[]';
    const fields = entries.map(
      ([key, item]) => `${inner}'${key}' => ${toPhpLiteral(item, indent + 1)}`,
    );
    return `[\n${fields.join(',\n')},\n${pad}]`;
  }
  return 'null';
}

function rubySymbol(key: string): string {
  return IDENT.test(key) ? `${key}:` : `${JSON.stringify(key)} =>`;
}

function toRubyLiteral(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);
  if (value === null) return 'nil';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => `${inner}${toRubyLiteral(item, indent + 1)}`);
    return `[\n${items.join(',\n')},\n${pad}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return '{}';
    const fields = entries.map(
      ([key, item]) => `${inner}${rubySymbol(key)} ${toRubyLiteral(item, indent + 1)}`,
    );
    return `{\n${fields.join(',\n')},\n${pad}}`;
  }
  return 'nil';
}

/** Nested model names from OpenAPI schemas in OpenRoamHQ/openroam-sdks. */
const nestedType: Record<string, Record<string, string>> = {
  EsimOrderRequest: { items: 'EsimOrderRequestItem' },
  EsimOrderRequestItem: { inputs: 'EsimInputs' },
  EsimInputs: { maxPrice: 'MoneyInput' },
  AirtimeOrderRequest: { items: 'AirtimeOrderRequestItem' },
  AirtimeOrderRequestItem: { inputs: 'AirtimeInputs' },
  AirtimeInputs: { value: 'MoneyInput', maxPrice: 'MoneyInput' },
  UtilityOrderRequest: { items: 'UtilityOrderRequestItem' },
  UtilityOrderRequestItem: { inputs: 'UtilityInputs' },
  UtilityInputs: { value: 'MoneyInput', maxPrice: 'MoneyInput' },
  GiftCardOrderRequest: { items: 'GiftCardOrderRequestItem' },
  GiftCardOrderRequestItem: { inputs: 'GiftCardInputs' },
  GiftCardInputs: { value: 'MoneyInput', maxPrice: 'MoneyInput' },
  HotelOrderRequest: { items: 'HotelOrderRequestItem' },
  HotelOrderRequestItem: { inputs: 'HotelInputs' },
  HotelInputs: {
    holder: 'LeadGuestInput',
    roomGuests: 'RoomGuestsInput',
    maxPrice: 'MoneyInput',
  },
  RoomGuestsInput: { guests: 'GuestInput' },
  HotelSearchRequest: {
    searchCriteria: 'HotelSearchCriteria',
    rooms: 'RoomOccupancyInput',
    filters: 'HotelSearchFilters',
  },
  HotelSearchCriteria: { location: 'HotelSearchArea' },
  FlightSearchRequest: {
    slices: 'FlightSearchSlice',
    passengers: 'FlightSearchPassenger',
    filters: 'FlightSearchFilters',
  },
  FlightOrderRequest: { items: 'FlightOrderRequestItem' },
  FlightOrderRequestItem: { inputs: 'FlightInputs' },
  FlightInputs: {
    passengers: 'PassengerInput',
    selectedServices: 'SelectedServiceInput',
    maxPrice: 'MoneyInput',
  },
  PassengerInput: {
    identityDocuments: 'IdentityDocumentInput',
    selectedSeats: 'SelectedSeatInput',
  },
  MixedOrderRequest: { items: 'MixedOrderRequestItem', maxTotal: 'MoneyInput' },
  CheckoutConfirmRequest: { amount: 'MoneyInput' },
  WalletTransferRequest: { amount: 'MoneyInput' },
  WalletCreateRequest: {},
  BrowserSessionCreateRequest: {},
  BrowserSessionRevokeRequest: {},
  EsimSmsRequest: {},
  EsimProvisioningRequest: {},
  OrderEmailResendRequest: {},
  OrderItemChangeRequest: { inputs: 'OrderItemChangeInputs' },
  OrderItemCancellationRequest: {},
};

function childType(parent: string | undefined, key: string, value: unknown): string | undefined {
  if (parent && nestedType[parent]?.[key]) return nestedType[parent][key];
  if (isMoney(value)) return 'MoneyInput';
  return undefined;
}

function isMoney(value: unknown): boolean {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const keys = Object.keys(value as Record<string, unknown>);
  return keys.includes('amount') && keys.includes('currency') && keys.length <= 3;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toJavaExpr(value: unknown, typeName: string | undefined, indent = 0): string {
  const inner = '    '.repeat(indent + 1);
  const pad = '    '.repeat(indent);
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Number.isInteger(value) ? String(value) : `${value}d`;
  }
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'List.of()';
    const itemType = typeName;
    const items = value.map((item) => `${inner}${toJavaExpr(item, itemType, indent + 1)}`);
    return `List.of(\n${items.join(',\n')}\n${pad})`;
  }
  if (isRecord(value)) {
    const type = typeName ?? 'Object';
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return `new ${type}()`;
    const setters = entries.map(([key, item]) => {
      const child = childType(type, key, item);
      return `.${key}(${toJavaExpr(item, child, indent + 1)})`;
    });
    if (setters.every((part) => !part.includes('\n')) && setters.join('').length < 80) {
      return `new ${type}()${setters.join('')}`;
    }
    return `new ${type}()\n${inner}${setters.join(`\n${inner}`)}`;
  }
  return 'null';
}

function toCsharpExpr(value: unknown, typeName: string | undefined, indent = 0): string {
  const inner = '    '.repeat(indent + 1);
  const pad = '    '.repeat(indent);
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Number.isInteger(value) ? String(value) : `${value}m`;
  }
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) {
    const itemType = typeName ?? 'object';
    if (value.length === 0) return `new List<${itemType}>()`;
    const items = value.map((item) => `${inner}${toCsharpExpr(item, itemType, indent + 1)}`);
    return `new List<${itemType}>\n${pad}{\n${items.join(',\n')},\n${pad}}`;
  }
  if (isRecord(value)) {
    const type = typeName ?? 'object';
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    if (entries.length === 0) return `new ${type}()`;
    const fields = entries.map(([key, item]) => {
      const child = childType(type, key, item);
      return `${inner}${pascal(key)} = ${toCsharpExpr(item, child, indent + 1)}`;
    });
    return `new ${type}\n${pad}{\n${fields.join(',\n')},\n${pad}}`;
  }
  return 'null';
}

function toDartExpr(value: unknown, typeName: string | undefined, indent = 0): string {
  const inner = '  '.repeat(indent + 1);
  const pad = '  '.repeat(indent);
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => `${inner}${toDartExpr(item, typeName, indent + 1)}`);
    return `[\n${items.join(',\n')},\n${pad}]`;
  }
  if (isRecord(value)) {
    const type = typeName;
    const entries = Object.entries(value).filter(([, item]) => item !== undefined);
    if (!type) return toTsLiteral(value, indent);
    if (entries.length === 0) return `${type}()`;
    const fields = entries.map(([key, item]) => {
      const child = childType(type, key, item);
      return `${inner}${key}: ${toDartExpr(item, child, indent + 1)}`;
    });
    return `${type}(\n${fields.join(',\n')},\n${pad})`;
  }
  return 'null';
}

function pythonKwargs(query: Record<string, unknown>, indent = 1): string {
  const inner = '    '.repeat(indent);
  const entries = Object.entries(query);
  if (entries.length === 0) return '';
  if (entries.length === 1) {
    const [key, value] = entries[0] ?? ['', null];
    return `${snakeKey(key)}=${toPythonLiteral(value)}`;
  }
  return entries.map(([key, value]) => `${inner}${snakeKey(key)}=${toPythonLiteral(value, indent)}`).join(',\n');
}

function dartNamedArgs(query: Record<string, unknown>, indent = 1): string {
  const inner = '  '.repeat(indent);
  const entries = Object.entries(query);
  if (entries.length === 0) return '';
  if (entries.length === 1) {
    const [key, value] = entries[0] ?? ['', null];
    return `${key}: ${toDartExpr(value, undefined)}`;
  }
  return entries.map(([key, value]) => `${inner}${key}: ${toDartExpr(value, undefined, indent)}`).join(',\n');
}

function rubyKwargs(query: Record<string, unknown>, indent = 1): string {
  const inner = '  '.repeat(indent);
  const entries = Object.entries(query);
  if (entries.length === 0) return '';
  if (entries.length === 1) {
    const [key, value] = entries[0] ?? ['', null];
    return `${snakeKey(key)}: ${toRubyLiteral(value)}`;
  }
  return entries.map(([key, value]) => `${inner}${snakeKey(key)}: ${toRubyLiteral(value, indent)}`).join(',\n');
}

function goPtr(value: unknown, type: SdkQueryType | undefined): string {
  if (typeof value === 'boolean') return `openroam.PtrBool(${value})`;
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (type === 'number' && !Number.isInteger(value)) return `openroam.PtrFloat64(${value})`;
    return `openroam.PtrInt32(${Math.trunc(value)})`;
  }
  if (Array.isArray(value)) {
    const items = value.map((item) => (typeof item === 'string' ? JSON.stringify(item) : String(item)));
    return `[]string{${items.join(', ')}}`;
  }
  return `openroam.PtrString(${JSON.stringify(String(value))})`;
}

function goQueryStruct(operation: SdkOperation, query: Record<string, unknown>): string {
  const type = queryTypeName(operation);
  const types = sdkQueryTypes[operation.operationId] ?? {};
  const entries = Object.entries(query);
  if (entries.length === 0) return `&openroam.${type}{}`;
  const fields = entries.map(([key, value]) => `		${pascal(key)}: ${goPtr(value, types[key])},`);
  return `&openroam.${type}{\n${fields.join('\n')}\n	}`;
}

function javaQueryExpr(operation: SdkOperation, query: Record<string, unknown>): string {
  const type = queryTypeName(operation);
  const entries = Object.entries(query);
  if (entries.length === 0) return `new ${type}()`;
  const setters = entries.map(([key, value]) => `.${key}(${toJavaExpr(value, undefined, 1)})`);
  return `new ${type}()${setters.join('\n        ')}`.replaceAll('\n        .', '\n        .');
}

function csharpQueryExpr(operation: SdkOperation, query: Record<string, unknown>): string {
  const type = queryTypeName(operation);
  const entries = Object.entries(query);
  if (entries.length === 0) return `new ${type}()`;
  const fields = entries.map(([key, value]) => `    ${pascal(key)} = ${toCsharpExpr(value, undefined, 1)}`);
  return `new ${type}\n{\n${fields.join(',\n')},\n}`;
}

function pathArg(language: SdkSampleLanguage, name: string, value: string): string {
  if ((language === 'java' || language === 'csharp') && UUID.test(value) && !STRING_PATH.has(name)) {
    return language === 'java' ? `UUID.fromString(${JSON.stringify(value)})` : `Guid.Parse(${JSON.stringify(value)})`;
  }
  return JSON.stringify(value);
}

function wrapCall(language: SdkSampleLanguage, call: string): string {
  switch (language) {
    case 'ts':
    case 'dart':
    case 'csharp':
      return `var result = await ${call};`;
    case 'python':
    case 'ruby':
      return `result = ${call}`;
    case 'php':
      return `$result = ${call};`;
    case 'java':
      return `var result = ${call};`;
    case 'go':
      return `result, err := ${call}\nif err != nil {\n	return err\n}`;
    default: {
      const exhaustive: never = language;
      return exhaustive;
    }
  }
}

function generateCall(language: SdkSampleLanguage, parsed: ParsedSdkRequest): string {
  const { operation, pathValues, query, body, includeQuery, includeBody, idempotencyKey } = parsed;
  const bodyType = methodDoc(operation).bodyType;
  const pathArgs = operation.pathParams.map((name) => pathArg(language, name, pathValues[name] ?? name));

  switch (language) {
    case 'ts': {
      const args = [...pathArgs];
      if (includeQuery) args.push(toTsLiteral(query));
      if (includeBody) args.push(toTsLiteral(body));
      if (idempotencyKey) args.push(`{ idempotencyKey: ${JSON.stringify(idempotencyKey)} }`);
      return wrapCall(language, `openroam.${operation.resource}.${operation.name}(${args.join(', ')})`);
    }
    case 'python': {
      const args = [...pathArgs];
      if (includeQuery) {
        const kwargs = pythonKwargs(query);
        if (kwargs) args.push(kwargs.includes('\n') ? `\n${kwargs}` : kwargs);
      }
      if (includeBody) args.push(toPythonLiteral(body));
      if (idempotencyKey) args.push(`idempotency_key=${JSON.stringify(idempotencyKey)}`);
      const joined = args.join(', ');
      return wrapCall(
        language,
        `openroam.${snake(operation.resource)}.${snake(operation.name)}(${joined})`,
      );
    }
    case 'go': {
      const args = ['ctx', ...pathArgs];
      if (includeQuery) args.push(goQueryStruct(operation, query));
      if (includeBody) {
        const jsonBody = JSON.stringify(body ?? {}, null, '\t');
        const type = bodyType ?? 'map[string]any';
        return `var body openroam.${type}
if err := json.Unmarshal([]byte(\`${jsonBody}\`), &body); err != nil {
	return err
}
${wrapCall(language, `client.${pascal(operation.resource)}.${pascal(operation.name)}(${['ctx', ...pathArgs, '&body', ...(idempotencyKey ? [`openroam.WithIdempotencyKey(${JSON.stringify(idempotencyKey)})`] : [])].join(', ')})`)}`;
      }
      if (idempotencyKey) args.push(`openroam.WithIdempotencyKey(${JSON.stringify(idempotencyKey)})`);
      return wrapCall(language, `client.${pascal(operation.resource)}.${pascal(operation.name)}(${args.join(', ')})`);
    }
    case 'php': {
      const args = [...pathArgs];
      if (includeQuery) args.push(toPhpLiteral(query));
      if (includeBody) args.push(toPhpLiteral(body));
      if (idempotencyKey) args.push(`['idempotencyKey' => ${JSON.stringify(idempotencyKey).replaceAll('"', "'")}]`);
      return wrapCall(language, `$openroam->${operation.resource}->${operation.name}(${args.join(', ')})`);
    }
    case 'java': {
      const args = [...pathArgs];
      if (includeQuery) args.push(javaQueryExpr(operation, query));
      if (includeBody) args.push(toJavaExpr(body, bodyType));
      if (idempotencyKey) args.push(`new RequestOptions().idempotencyKey(${JSON.stringify(idempotencyKey)})`);
      const joined = args.join(',\n        ');
      return wrapCall(
        language,
        `openroam.${operation.resource}().${operation.name}(${args.length > 1 ? `\n        ${joined}` : joined})`,
      );
    }
    case 'csharp': {
      const args = [...pathArgs];
      if (includeQuery) args.push(csharpQueryExpr(operation, query));
      if (includeBody) args.push(toCsharpExpr(body, bodyType));
      if (idempotencyKey) {
        args.push(`new OrderRequestOptions { IdempotencyKey = ${JSON.stringify(idempotencyKey)} }`);
      }
      const joined = args.join(',\n    ');
      return wrapCall(
        language,
        `openroam.${pascal(operation.resource)}.${pascal(operation.name)}Async(${args.length > 1 ? `\n    ${joined}` : joined})`,
      );
    }
    case 'dart': {
      const args = [...pathArgs];
      if (includeQuery) {
        const named = dartNamedArgs(query);
        if (named) args.push(named);
      }
      if (includeBody) args.push(toDartExpr(body, bodyType));
      if (idempotencyKey) args.push(`idempotencyKey: ${JSON.stringify(idempotencyKey)}`);
      const joined = args.join(', ');
      return wrapCall(language, `openroam.${operation.resource}.${operation.name}(${joined})`);
    }
    case 'ruby': {
      const args = [...pathArgs];
      if (includeQuery) {
        const kwargs = rubyKwargs(query);
        if (kwargs) args.push(kwargs);
      }
      if (includeBody) args.push(toRubyLiteral(body));
      if (idempotencyKey) args.push(`idempotency_key: ${JSON.stringify(idempotencyKey)}`);
      return wrapCall(
        language,
        `openroam.${snake(operation.resource)}.${snake(operation.name)}(${args.join(', ')})`,
      );
    }
    default: {
      const exhaustive: never = language;
      return exhaustive;
    }
  }
}

function goSetupForBody(setup: string, includeBody: boolean): string {
  if (!includeBody) return setup;
  if (setup.includes('"encoding/json"')) return setup;
  return setup.replace(
    `import (
	"context"
	"os"`,
    `import (
	"context"
	"encoding/json"
	"os"`,
  );
}

function javaSetupForUuid(setup: string, parsed: ParsedSdkRequest): string {
  const needsUuid = parsed.operation.pathParams.some(
    (name) => UUID.test(parsed.pathValues[name] ?? '') && !STRING_PATH.has(name),
  );
  if (!needsUuid || setup.includes('java.util.UUID')) return setup;
  return `import java.util.UUID;\n${setup}`;
}

export function generateSdkSample(
  language: SdkSampleLanguage,
  parsed: ParsedSdkRequest,
  options: { includeSetup?: boolean } = {},
): string {
  const includeSetup = options.includeSetup !== false;
  const explanation = comment(language, methodExplanation(parsed.operation, 'plain'));
  const call = generateCall(language, parsed);
  if (!includeSetup) return `${explanation}\n${call}`;
  let setup = clientSetup(language, parsed.operation);
  if (language === 'go') setup = goSetupForBody(setup, parsed.includeBody);
  if (language === 'java') setup = javaSetupForUuid(setup, parsed);
  return `${explanation}\n${setup}\n\n${call}`;
}

const WEBHOOK_SAMPLES: Record<SdkSampleLanguage, string> = {
  ts: `import { verifyWebhook } from '@openroam/sdk';

await verifyWebhook({
  secret: process.env.OPENROAM_WEBHOOK_SECRET!,
  timestamp: headers['x-openroam-timestamp'],
  eventId: headers['x-openroam-event-id'],
  signature: headers['x-openroam-signature'],
  rawBody,
});`,
  python: `import os
from openroam import verify_webhook

verify_webhook(
    secret=os.environ["OPENROAM_WEBHOOK_SECRET"],
    timestamp=headers["X-OpenRoam-Timestamp"],
    event_id=headers["X-OpenRoam-Event-Id"],
    signature=headers["X-OpenRoam-Signature"],
    raw_body=raw_body,
)`,
  go: `err := openroam.VerifyWebhook(secret,
	r.Header.Get("X-OpenRoam-Timestamp"), r.Header.Get("X-OpenRoam-Event-Id"),
	r.Header.Get("X-OpenRoam-Signature"),
	rawBody,
	0, time.Time{})
if err != nil {
	return err
}`,
  php: `use OpenRoam\\Webhooks;

Webhooks::verify(
    secret: getenv('OPENROAM_WEBHOOK_SECRET'),
    timestamp: $_SERVER['HTTP_X_OPENROAM_TIMESTAMP'],
    eventId: $_SERVER['HTTP_X_OPENROAM_EVENT_ID'],
    signature: $_SERVER['HTTP_X_OPENROAM_SIGNATURE'],
    rawBody: file_get_contents('php://input'),
);`,
  java: `import com.openroam.sdk.Webhooks;

Webhooks.verify(secret, timestampHeader, eventIdHeader, signatureHeader, rawBodyBytes);`,
  csharp: `OpenRoamWebhooks.Verify(secret, timestampHeader, eventIdHeader, signatureHeader, rawBody);`,
  dart: `verifyWebhook(
  secret: secret,
  timestamp: headers['x-openroam-timestamp']!,
  eventId: headers['x-openroam-event-id']!,
  signature: headers['x-openroam-signature']!,
  rawBody: rawBody,
);`,
  ruby: `OpenRoam.verify_webhook(
  secret: ENV.fetch('OPENROAM_WEBHOOK_SECRET'),
  timestamp: request.headers['X-OpenRoam-Timestamp'],
  event_id: request.headers['X-OpenRoam-Event-Id'],
  signature: request.headers['X-OpenRoam-Signature'],
  raw_body: request.raw_post,
)`,
};

export function webhookSample(language: SdkSampleLanguage): string {
  return WEBHOOK_SAMPLES[language];
}

export function unmatchedSample(language: SdkSampleLanguage, method: string, pathname: string): string {
  if (!pathname.startsWith('/v1/')) return webhookSample(language);
  return comment(language, `No official SDK method is documented for ${method.toUpperCase()} ${pathname}.`);
}

export const sdkTabMeta: { language: SdkSampleLanguage; label: string; lang: string }[] = [
  { language: 'ts', label: 'TypeScript', lang: 'ts' },
  { language: 'python', label: 'Python', lang: 'python' },
  { language: 'go', label: 'Go', lang: 'go' },
  { language: 'php', label: 'PHP', lang: 'php' },
  { language: 'java', label: 'Java', lang: 'java' },
  { language: 'csharp', label: '.NET', lang: 'csharp' },
  { language: 'dart', label: 'Dart', lang: 'dart' },
  { language: 'ruby', label: 'Ruby', lang: 'ruby' },
];

export function createLanguageGenerator(
  language: SdkSampleLanguage,
  match: (method: string, pathname: string) => { operation: SdkOperation; pathValues: Record<string, string> } | undefined,
): CodeUsageGenerator {
  const meta = sdkTabMeta.find((item) => item.language === language);
  if (!meta) throw new Error(`Unknown SDK language ${language}`);
  return {
    label: meta.label,
    lang: meta.lang,
    generate(data) {
      const pathname = requestPathname(data.url);
      const matched = match(data.method, pathname);
      if (!matched) return unmatchedSample(language, data.method, pathname);
      return generateSdkSample(language, parseSdkRequest(data, matched));
    },
  };
}

export const sdkLanguageOrder: SdkSampleLanguage[] = sdkTabMeta.map((item) => item.language);
