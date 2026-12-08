import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import ProtectedRoute from '@/shared/components/routes/ProtectedRoute';
import Button from '@/shared/components/ui/Button/Button';

export default function AnalyticsGuard({ children }) {
    const { user, sessionRestoring } = useSelector((state) => state.auth);
    if (sessionRestoring) return <ProtectedRoute>{children}</ProtectedRoute>;
    if (user && (user.role !== 'admin' || user.isActive === false)) {
        return (
            <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 sm:p-6">
                <section className="w-full max-w-md rounded-[var(--radius-2xl)] border border-[var(--border-default)] bg-[var(--bg-elevated)] p-6 sm:p-8 text-center [box-shadow:var(--elevation-2)]">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-danger-border bg-danger-bg text-danger-text">
                        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-foreground">403 — Access denied</h1>
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                        Analytics is available to administrators only.
                    </p>
                    <Button asChild variant="secondary" size="md" className="mt-5">
                        <Link to="/dashboard">
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>Back to dashboard</span>
                        </Link>
                    </Button>
                </section>
            </main>
        );
    }
    return <ProtectedRoute>{children}</ProtectedRoute>;
}
