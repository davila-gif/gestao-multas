import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { PaymentPage } from "@/features/payments/components/payment-page";
import { getFineByIdForUser } from "@/lib/db/fines";
import { requireSession } from "@/lib/auth/session";
type PageProps = { params: Promise<{ id: string }> };
export default async function FinePaymentPage({ params }: PageProps) { const session = await requireSession(); const id = Number((await params).id); if (!Number.isInteger(id) || id < 1) notFound(); const fine = getFineByIdForUser(id, session.id); if (!fine) notFound(); const payload = fine.paymentQrPayload ?? `MULTAS-DEMONSTRACAO|ID:${fine.id}|VALOR:${(fine.amountCents / 100).toFixed(2)}`; const qrCode = await QRCode.toDataURL(payload, { errorCorrectionLevel: "M", margin: 1, width: 480, color: { dark: "#0b0b0b", light: "#ffffff" } }); return <PaymentPage fine={fine} qrCode={qrCode} />; }
