import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { PokemonApiResponse, PokemonResumo, APIError, LocalBoxError } from "./types.js";

// SERVIÇO 1: Integração com a API Externa
export class PokeApiService {
  private readonly baseUrl = "https://pokeapi.co/api/v2/pokemon";

  async buscarPokemon(nomeOuId: string): Promise<PokemonResumo> {
    const termo = nomeOuId.trim().toLowerCase();
    
    try {
      const resposta = await fetch(`${this.baseUrl}/${termo}`);
      
      if (!resposta.ok) {
        throw new APIError(`Pokémon '${nomeOuId}' não encontrado (Status: ${resposta.status}).`);
      }

      const dados: PokemonApiResponse = await resposta.json();
      
      // Método de array obrigatório: .map()
      const tipos = dados.types.map(item => item.type.name);

      return {
        id: dados.id,
        nome: dados.name,
        tipos,
        altura: dados.height,
        peso: dados.weight
      };
    } catch (erro) {
      if (erro instanceof APIError) throw erro;
      throw new APIError("Falha de comunicação com o servidor da PokeAPI.");
    }
  }
}

// SERVIÇO 2: Persistência Assíncrona em Disco (node:fs/promises)
export class BoxService {
  private readonly caminhoArquivo = join(process.cwd(), "pc_box.json");

  async lerCatalogo(): Promise<PokemonResumo[]> {
    try {
      const dados = await readFile(this.caminhoArquivo, "utf-8");
      return JSON.parse(dados) as PokemonResumo[];
    } catch {
      // Se o arquivo não existir, inicializa com um array vazio
      await writeFile(this.caminhoArquivo, JSON.stringify([]), "utf-8");
      return [];
    }
  }

  async adicionar(pokemon: PokemonResumo): Promise<void> {
    const catalogo = await this.lerCatalogo();
    
    // Método de array obrigatório: .some() (Bloqueio de Duplicados)
    const jaExiste = catalogo.some(item => item.id === pokemon.id);
    if (jaExiste) {
      throw new LocalBoxError(`[AVISO] ${pokemon.nome} já está no catálogo.`);
    }

    catalogo.push(pokemon);
    await writeFile(this.caminhoArquivo, JSON.stringify(catalogo, null, 2), "utf-8");
  }

  async remover(id: number): Promise<void> {
    const catalogo = await this.lerCatalogo();
    
    // Método de array obrigatório: .find()
    const pokemon = catalogo.find(item => item.id === id);
    if (!pokemon) {
      throw new LocalBoxError(`Nenhum Pokémon encontrado com o ID ${id}.`);
    }

    // Método de array obrigatório: .filter() (Remoção Imutável)
    const novoCatalogo = catalogo.filter(item => item.id !== id);
    await writeFile(this.caminhoArquivo, JSON.stringify(novoCatalogo, null, 2), "utf-8");
  }
}