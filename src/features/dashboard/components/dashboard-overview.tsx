import type { User } from "@/types/user";
import type { FineSummary } from "@/types/fine";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function DashboardOverview({ user, summary }: { user: User; summary: FineSummary }) {
  const summaryCards = [
    { label: "Multas na semana", value: String(summary.weekCount), detail: "Registros nos últimos 7 dias" },
    { label: "Multas no mês", value: String(summary.monthCount), detail: `${summary.totalCount} no total` },
    { label: "Pendentes", value: String(summary.pendingCount), detail: `${currency.format(summary.pendingAmountCents / 100)} a pagar` },
    { label: "Pagas", value: String(summary.paidCount), detail: `${currency.format(summary.paidAmountCents / 100)} confirmado` },
  ];
  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand"><span className="brand-mark">GM</span><span>Gestão de Multas</span></div>
        <nav aria-label="Navegação principal" className="dashboard-nav">
          <a aria-current="page" href="/dashboard">Visão geral</a>
          <a href="/minhas-multas">Minhas multas</a>
          <a href="/pagamentos">Pagamentos</a>
          <a href="/perfil">Perfil</a>
          {user.role === "admin" && <a href="/admin">Administração</a>}
        </nav>
      </aside>

      <section className="dashboard-content">
        <header className="dashboard-header">
          <div><p className="eyebrow">Visão geral</p><h1>Olá, {user.name}.</h1><p>Veja o resumo das suas multas e pagamentos.</p></div>
          <div className="user-chip"><span>{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{user.role === "admin" ? "Administrador" : "Colaborador"}</small></div></div>
        </header>

        <section aria-label="Resumo de multas" className="summary-grid">
          {summaryCards.map((card) => <article className="summary-card" key={card.label}><p>{card.label}</p><strong>{card.value}</strong><small>{card.detail}</small></article>)}
        </section>

        <section className="recent-section">
          <div className="section-heading"><div><h2>Multas recentes</h2><p>Os lançamentos aparecerão aqui assim que forem cadastrados.</p></div><a className="count-badge" href="/minhas-multas">Ver todas</a></div>
          <div className="empty-state"><span className="empty-icon" aria-hidden="true">—</span><h3>Nenhuma multa encontrada</h3><p>Você ainda não possui multas registradas.</p></div>
        </section>
      </section>
    </main>
  );
}
