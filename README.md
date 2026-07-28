# Gestão de Multas

Sistema web interno para consulta e gerenciamento de multas de funcionários.

## Stack definida

- Next.js com React e TypeScript;
- App Router para páginas e rotas de servidor;
- CSS global inicial, sem biblioteca visual acoplada.

Essa escolha permite implementar autenticação, controle de acesso no servidor e banco de dados nas próximas etapas, mantendo o projeto simples para o porte inicial e preparado para crescer.

## Estrutura inicial

```text
src/
  app/          # rotas e layout global
  components/   # componentes compartilhados
  features/     # módulos por domínio (login, multas, usuários etc.)
  lib/          # integrações e utilitários de servidor
  types/        # tipos compartilhados
public/         # arquivos estáticos
```

## Executar localmente

Após instalar as dependências, execute:

```bash
pnpm install
pnpm dev
```

Abra `http://localhost:3000`. Nesta etapa a página apenas confirma que a estrutura está preparada; nenhuma autenticação, banco de dados ou regra de negócio foi implementada.

## Próximas etapas aprovadas pelo solicitante

1. Página de login (concluída);
2. Autenticação e sessão (concluída);
3. Banco de dados e usuários (concluída com SQLite local e APIs protegidas);
4. Dashboard (concluído; aguardando dados de multas);
5. Multas, detalhes, pagamento e administração.
