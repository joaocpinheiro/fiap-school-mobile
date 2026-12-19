import { Component, type ReactNode } from 'react';
import { Box, ErrorState } from '../shared/ui';

type Props = { children: ReactNode };
type State = { failed: boolean };

/**
 * Último recurso: se uma tela falhar ao desenhar, mostra a mensagem em vez de o app fechar.
 * "TENTAR DE NOVO" monta tudo outra vez, e a sessão salva continua valendo. Erros de dados não
 * chegam aqui: cada tela já trata os seus. O React só oferece este recurso em classes.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  retry = () => this.setState({ failed: false });

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <Box flex={1} backgroundColor="background" justifyContent="center">
        <ErrorState
          message="Algo deu errado. Pode tentar novamente?"
          onRetry={this.retry}
        />
      </Box>
    );
  }
}
