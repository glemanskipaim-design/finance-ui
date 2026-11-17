export interface SaldoConta {
  id: number;
  descricao: string;
  saldo: number;
}

export interface Saldo {
  contas: SaldoConta[];
  total: number;
}
