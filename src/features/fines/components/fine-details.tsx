import type { Fine } from "@/types/fine";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" });
const statusLabels = { pending: "Pendente", paid: "Paga", under_review: "Em análise" };

function readableDate(value: string | null) {
  return value ? date.format(new Date(`${value}T12:00:00`)) : "Não informado";
}

export function FineDetails({ fine }: { fine: Fine }) {
  return (
    <main className="details-page">
      <header className="details-header"><a className="back-link" href="/minhas-multas">← Voltar para minhas multas</a><p className="eyebrow">Detalhes da multa</p><div className="details-title"><div><h1>Multa #{fine.id}</h1><p>Informações registradas pela administração.</p></div><span className={`status status-${fine.status}`}>{statusLabels[fine.status]}</span></div></header>
      <section className="details-grid">
        <article className="detail-card main-detail"><p className="detail-label">Motivo informado</p><h2>{fine.reason}</h2><p className="detail-description">{fine.description || "A administração não adicionou uma descrição complementar para esta multa."}</p></article>
        <article className="detail-card amount-card"><p className="detail-label">Valor da multa</p><strong>{currency.format(fine.amountCents / 100)}</strong>{fine.status === "pending" && <a className="payment-button" href={`/multas/${fine.id}/pagamento`}>Pagar multa</a>}</article>
        <article className="detail-card"><p className="detail-label">Data da multa</p><strong>{readableDate(fine.occurredAt)}</strong></article>
        <article className="detail-card"><p className="detail-label">Vencimento</p><strong>{readableDate(fine.dueDate)}</strong></article>
        <article className="detail-card"><p className="detail-label">Status</p><strong>{statusLabels[fine.status]}</strong></article>
        <article className="detail-card"><p className="detail-label">Identificação</p><strong>#{fine.id}</strong></article>
      </section>
    </main>
  );
}
