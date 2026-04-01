export interface Barbershop {
  id: string;
  nome: string;
  logo: string | null;
  fotoCapa: string | null;
  morada: string;
  latitude: number;
  longitude: number;
  telefone: string;
  descricao: string;
  horario: HorarioFuncionamento;
  servicos: Servico[];
  avaliacao: number;
  totalAvaliacoes: number;
  nif: string;
  qrCodeData: string;
  totalCarimbos: number;
  premio: string;
  cardDesign: CardDesign;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface HorarioFuncionamento {
  segunda: HorarioDia;
  terca: HorarioDia;
  quarta: HorarioDia;
  quinta: HorarioDia;
  sexta: HorarioDia;
  sabado: HorarioDia;
  domingo: HorarioDia;
}

export interface HorarioDia {
  aberto: boolean;
  abertura: string;
  fecho: string;
}

export interface Servico {
  id: string;
  nome: string;
  preco: number;
  descricao: string;
}

export interface CardDesign {
  corFundo: string;
  imagemFundo: string | null;
  posicaoLogo: 'top-left' | 'top-right';
}
