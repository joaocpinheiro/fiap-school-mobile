const CPF_LENGTH = 11;

/** Mantém só os números, no máximo 11. Aceita texto colado com ou sem pontuação. */
export function cpfDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, CPF_LENGTH);
}

/** Aplica a máscara XXX.XXX.XXX-XX conforme a pessoa digita. */
export function formatCpf(value: string): string {
  return cpfDigits(value)
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, '$1-$2');
}

export function isCpfComplete(value: string): boolean {
  return cpfDigits(value).length === CPF_LENGTH;
}
