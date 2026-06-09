import { PokeApiService, BoxService } from "./services.js";

// CONTROLLER: Camada de Interface do Usuário (Terminal)
class TerminalController {
  constructor(
    private pokeApi: PokeApiService,
    private boxService: BoxService
  ) {}

  async processarAdicao(nomeOuId: string): Promise<void> {
    try {
      const pokemon = await this.pokeApi.buscarPokemon(nomeOuId);
      console.log(`[OK] Conexão externa concluída: ${pokemon.nome}`);
      
      await this.boxService.adicionar(pokemon);
      console.log(`[OK] Mudança salva em disco: ${pokemon.nome} adicionado.`);
    } catch (erro: any) {
      console.log(`[ALERTA/ERRO] ${erro.message}`);
    }
  }

  async processarRemocao(id: number): Promise<void> {
    try {
      await this.boxService.remover(id);
      console.log(`[OK] Mudança salva em disco: ID ${id} foi removido.`);
    } catch (erro: any) {
      console.log(`[ALERTA] ${erro.message}`);
    }
  }

  async exibirPainel(): Promise<void> {
    try {
      const catalogo = await this.boxService.lerCatalogo();
      
      if (catalogo.length === 0) {
        console.log("[AVISO] Catálogo local está vazio.");
        return;
      }

      console.log("\n================ POKÉDEX LOCAL (pc_box.json) ================");
      // Método de array obrigatório: .forEach()
      catalogo.forEach(p => {
        console.log(`#${p.id} - ${p.nome.toUpperCase()} | Tipos: ${p.tipos.join(", ")} | Altura: ${p.altura} | Peso: ${p.peso}`);
      });
      console.log("=============================================================\n");
    } catch (erro: any) {
      console.log(`[ERRO] Falha ao renderizar painel: ${erro.message}`);
    }
  }
}

// MAIN: Inicialização do Sistema (Bootstrapping com Injeção de Dependência)
async function bootstrap() {
  const pokeApi = new PokeApiService();
  const boxService = new BoxService();
  const app = new TerminalController(pokeApi, boxService);

  console.log("🚀 Iniciando Engine CLI de Microsserviço Pokédex...\n");

  // Simulação das regras e rotinas pedidas
  await app.processarAdicao("pikachu");
  await app.processarAdicao("25"); // Testando bloqueio de duplicados
  await app.processarAdicao("charmander");
  await app.processarAdicao("pokemon-inexistente"); // Testando erro 404

  await app.exibirPainel();

  await app.processarRemocao(25); // Removendo Pikachu por ID
  await app.exibirPainel();
}

bootstrap();