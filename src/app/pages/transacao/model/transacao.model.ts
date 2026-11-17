import { Categoria } from '../../categoria/model/categoria.model';
import { Conta } from '../../conta/model/conta.model';

export type TipoTransacao = 'R' | 'D'; // R = receita, D = despesa

export interface Transacao {
  id?: number;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  dataTransacao: string; // "2026-11-16"
  conta: Conta;
  categoria: Categoria | null; // null nas transações de transferência
  transferencia?: string | null; // código que liga as duas pernas de uma transferência
}

export interface Transferencia {
  contaOrigemId: number;
  contaDestinoId: number;
  valor: number;
  data: string;
  descricao: string;
}
