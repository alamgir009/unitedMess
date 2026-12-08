import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/shared/components/ui';

const NotFoundPage = () => {
    const navigate = useNavigate();

    return (
        <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-12 sm:px-6">
            <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 sm:p-10 shadow-sm text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-danger-border bg-danger-bg px-3 py-1 text-xs font-semibold uppercase tracking-wider text-danger-text mb-6">
                    <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-hidden="true" />
                    Error 404 · Route Not Found
                </div>

                <p className="text-6xl sm:text-7xl font-bold tracking-tight tabular-nums text-foreground mb-3">
                    404
                </p>

                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mb-2">
                    This page could not be found
                </h1>

                <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed mb-6">
                    The link may be outdated, moved, or mistyped. Return to the main portal or navigate back to your previous page.
                </p>

                <div className="rounded-xl border border-border bg-surface px-4 py-3 text-left font-mono text-xs text-muted-foreground mb-8 space-y-1">
                    <div><span className="text-foreground font-semibold">STATUS:</span> 404 Not Found</div>
                    <div><span className="text-foreground font-semibold">ACTION:</span> Verify URL or return to UnitedMess</div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
                    <Button asChild variant="primary" size="md" className="w-full sm:w-auto">
                        <Link to="/">Return Home</Link>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="md"
                        className="w-full sm:w-auto"
                        onClick={() => navigate(-1)}
                    >
                        Go Back
                    </Button>
                </div>

                <div className="pt-6 border-t border-border flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-muted-foreground">
                    <span>Quick links:</span>
                    <Link
                        to="/login"
                        className="inline-flex items-center min-h-[36px] px-3 rounded-lg border border-border bg-surface text-foreground hover:border-border-strong transition-colors"
                    >
                        Sign In
                    </Link>
                    <Link
                        to="/register"
                        className="inline-flex items-center min-h-[36px] px-3 rounded-lg border border-border bg-surface text-foreground hover:border-border-strong transition-colors"
                    >
                        Create Account
                    </Link>
                </div>
            </div>
        </main>
    );
};

export default NotFoundPage;
