# Transferência para o próximo agente

**Destino:** workspace Business **Time de Desenvolvimento**. **Base:** Modelo Banpará UI v0.22.0.

1. Abra este checkout como raiz do projeto. Leia [AGENTS.md](../AGENTS.md), [CONTEXT.md](CONTEXT.md), [STATUS.md](STATUS.md) e [ROADMAP.md). Use [HISTORY.md](HISTORY.md) para decisões anteriores, [ARCHITECTURE.md](ARCHITECTURE.md) para pontos de entrada e [ENVIRONMENT.md](ENVIRONMENT.md) para criar o ambiente.
2. No workspace Business, aponte uma nova sessão ao repositório de destino aprovado pelo responsável. Confirme acesso no GitHub do destino e verifique a branch antes do primeiro envio. Para repositório vazio, use a branch `main` do snapshot. Se houver histórico, escolha com o responsável uma branch de importação e integre por revisão, preservando o histórico existente.
3. Se a transferência for por arquivo Git bundle, verifique o arquivo e clone o snapshot em uma pasta nova. Configure a origem do checkout com o repositório Business autorizado. A sessão de origem ficou sem um remoto de desenvolvimento configurado.

   ```sh
   git bundle list-heads modelo-banpara-ui-migracao.bundle
   git clone --branch main modelo-banpara-ui-migracao.bundle modelo-banpara-ui
   ```

4. Instale as dependências conforme [ENVIRONMENT.md](ENVIRONMENT.md) e execute `npm test`. Abra a página inicial e confira `#/analytics`, `#/grafico-linhas`, `#/tabela-avancada`, `#/wizard` e `#/cobertura`. Use o [protótipo original](../reference/modelo-banpara-hero-original.html) para conferir o padrão visual.
5. Ao continuar, utilize os critérios da prioridade escolhida. Atualize a demonstração e seus registros juntos. Verifique dados legados, interação por teclado, mobile e temas. Revise estados adicionais à abertura e vincule a evidência antes de aumentar a cobertura registrada.
6. Se for publicar no Business, gere `dist/` e selecione o Site e público autorizados no destino. O checkout de publicação pessoal é separado. Use somente a distribuição estática na hospedagem. O repositório de desenvolvimento contém também a documentação e o material de validação.
7. Atualize [STATUS.md](STATUS.md), [HISTORY.md](HISTORY.md) e [ROADMAP.md](ROADMAP.md) quando houver uma mudança relevante. Preserve os comandos reproduzíveis e registre resultados medidos.

As capturas e relatórios acompanham o snapshot para conservar os pares, a revisão e os testes visuais. Trate as capturas de terceiros como evidência interna. Consulte [licenças](../THIRD-PARTY-LICENSES.md) antes de distribuir material de referência. A base inclui fontes, ativos, inventários e evidências. As dependências e o build são gerados no novo ambiente.
