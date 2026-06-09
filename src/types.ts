// Contrato de dados bruto da PokeAPI
export interface PokemonApiResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
}

// Contrato de dados simplificado do nosso sistema
export interface PokemonResumo {
  id: number;
  nome: string;
  tipos: string[];
  altura: number;
  peso: number;
}

// Classes de Exceções Customizadas (Tratamento de Erros)
export class APIError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "APIError";
  }
}

export class LocalBoxError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "LocalBoxError";
  }
}