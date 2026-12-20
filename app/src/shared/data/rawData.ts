/** Leitura segura de dados soltos (JSON): cada função falha com o caminho do campo, nunca com o valor. */

export class InvalidDataError extends Error {
  constructor(path: string) {
    // Só o caminho do campo: o valor pode ser um dado pessoal e não deve ir para o log.
    super(`Dado ausente ou inválido em "${path}"`);
    this.name = 'InvalidDataError';
  }
}

export type RawObject = Record<string, unknown>;

export function isObject(value: unknown): value is RawObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function asObject(value: unknown, path: string): RawObject {
  if (!isObject(value)) {
    throw new InvalidDataError(path);
  }
  return value;
}

export function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new InvalidDataError(path);
  }
  return value;
}

/** Item repetido deixaria um dos dois inalcançável na tela. */
export function assertUnique(values: (string | number)[], path: string) {
  if (new Set(values).size !== values.length) {
    throw new InvalidDataError(path);
  }
}

export function getString(
  source: RawObject,
  key: string,
  path: string,
): string {
  const value = source[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InvalidDataError(`${path}.${key}`);
  }
  return value;
}

export function getNumber(
  source: RawObject,
  key: string,
  path: string,
): number {
  const value = source[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new InvalidDataError(`${path}.${key}`);
  }
  return value;
}

/** Número que pode estar ausente ou `null` (ainda não lançado). Outro tipo é dado inválido. */
export function getNullableNumber(
  source: RawObject,
  key: string,
  path: string,
): number | null {
  const value = source[key];
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new InvalidDataError(`${path}.${key}`);
  }
  return value;
}
