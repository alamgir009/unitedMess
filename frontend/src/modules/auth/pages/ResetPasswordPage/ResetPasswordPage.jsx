import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { resetPassword, reset as resetAuth } from '../../store/auth.slice';
import { Button } from '@/shared/components/ui';
import PasswordInput from '@/shared/components/ui/PasswordInput/PasswordInput';

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const passwordTooShort = password.length > 0 && password.length < 10;
    const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(password.length < 10) return;
        if (password !== confirmPassword) return;
        dispatch(resetPassword({ token, password }));
    };

    useEffect(() => {
        if (isSuccess && !isLoading && !isError) {
            const timer = setTimeout(() => {
                dispatch(resetAuth());
                navigate('/login');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [isSuccess, isLoading, isError, dispatch, navigate]);

    useEffect(() => {
        return () => {
            dispatch(resetAuth());
        };
    }, [dispatch]);

    return (
        <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
            <div className="absolute top-6 left-4 sm:top-8 sm:left-8 z-10">
                <Link
                    to="/"
                    aria-label="Back to Home"
                    className="group inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted shadow-xs"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                    <span className="hidden sm:inline">Back to Home</span>
                </Link>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="flex flex-col items-center">
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    >
                        <img 
                            src="/assets/icons/unitedmess-icon-1024.png" 
                            alt="UnitedMess Logo" 
                            className="h-14 w-14 border border-border shadow-sm rounded-xl bg-card" 
                        />
                    </motion.div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={isSuccess ? 'success' : 'form'}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 20, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="mt-8"
                    >
                        <div className="card-elevated py-8 px-4 sm:px-8">
                            {isSuccess ? (
                                <div className="text-center py-6">
                                    <div className="mx-auto w-16 h-16 bg-success-bg border border-success-border rounded-xl flex items-center justify-center mb-6">
                                        <CheckCircle2 className="h-8 w-8 text-success-text" />
                                    </div>
                                    <h2 className="text-3xl font-extrabold text-foreground tracking-tight mb-4">
                                        Password reset successful!
                                    </h2>
                                    <p className="text-muted-foreground mb-8">
                                        Your password has been updated. Redirecting you to the login page...
                                    </p>
                                    <Link to="/login" onClick={() => dispatch(resetAuth())}>
                                        <Button size="lg" className="w-full rounded-xl">
                                            Login Now
                                        </Button>
                                    </Link>
                                </div>
                            ) : (
                                <>
                                    <div className="text-center mb-8">
                                        <div className="mx-auto w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                                            <ShieldCheck className="h-7 w-7 text-primary" />
                                        </div>
                                        <h2 className="text-3xl font-extrabold text-foreground tracking-tight">
                                            Reset password
                                        </h2>
                                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                                            Choose a new, strong password for your account.
                                        </p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div>
                                            <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">
                                                New Password
                                            </label>
                                            <PasswordInput
                                                id="password"
                                                name="password"
                                                autoComplete="new-password"
                                                required
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="Min 10 characters"
                                                size="lg"
                                                error={passwordTooShort ? 'Password must be at least 10 characters' : ''}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-1.5">
                                                Confirm New Password
                                            </label>
                                            <PasswordInput
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                autoComplete="new-password"
                                                required
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                placeholder="Confirm your password"
                                                size="lg"
                                                error={passwordsMismatch ? "Passwords don't match" : ''}
                                            />
                                        </div>

                                        {isError && message && (
                                            <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                                                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                                <span>{message}</span>
                                            </div>
                                        )}

                                        <Button 
                                            type="submit" 
                                            size="lg"
                                            isLoading={isLoading} 
                                            disabled={password !== confirmPassword || password.length < 10}
                                            className="w-full rounded-xl"
                                        >
                                            Reset Password
                                        </Button>

                                        <div className="text-center">
                                            <Link 
                                                to="/login" 
                                                onClick={() => dispatch(resetAuth())}
                                                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                                Back to login
                                            </Link>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
