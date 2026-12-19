import { useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { useSession } from '../../shared/session';
import { cpfDigits, formatCpf, isCpfComplete } from '../../shared/utils/cpf';

const INVALID_CREDENTIALS =
  'Usuário ou senha inválida.\nPode tentar novamente?';
const UNEXPECTED_ERROR = 'Não foi possível entrar agora.\nTente novamente.';

export function useSignInForm({ onFailure }: { onFailure: () => void }) {
  const { signIn } = useSession();
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // O estado só muda no próximo render; a ref barra um segundo toque antes disso.
  const inFlight = useRef(false);

  const canSubmit = isCpfComplete(cpf) && password.length > 0 && !submitting;

  async function submit() {
    if (!canSubmit || inFlight.current) {
      return;
    }
    inFlight.current = true;
    // Com o teclado aberto, a mensagem de erro ficaria escondida atrás do botão.
    Keyboard.dismiss();
    setSubmitting(true);
    setError(null);

    try {
      const succeeded = await signIn(cpfDigits(cpf), password);
      if (!succeeded) {
        setError(INVALID_CREDENTIALS);
        onFailure();
      }
    } catch {
      setError(UNEXPECTED_ERROR);
      onFailure();
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return {
    cpf,
    password,
    error,
    submitting,
    canSubmit,
    submit,
    changeCpf(value: string) {
      setCpf(formatCpf(value));
      setError(null);
    },
    changePassword(value: string) {
      setPassword(value);
      setError(null);
    },
  };
}
