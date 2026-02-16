import PaymentsTable from "@/components/admin/PaymentsTable";
import { MdPayments } from "react-icons/md";

export default function PaymentsPage() {
    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{
                fontSize: '1.875rem',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
            }}>
                <MdPayments style={{ color: '#2563eb' }} />
                Payments History
            </h1>
            <PaymentsTable />
        </div>
    );
}
