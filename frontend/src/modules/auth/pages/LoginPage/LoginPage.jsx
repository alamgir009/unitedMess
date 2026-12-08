import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import LoginForm from '../../components/LoginForm/LoginForm';
import { motion, AnimatePresence } from 'framer-motion';

const LoginPage = () => {

  // Where to redirect after login is now handled by GuestRoute.

  return (
  <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">

    {/* Back button */}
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
      
      {/* Logo */}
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
          key="login-form"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 20, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-8"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-foreground tracking-tight">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to continue to United Mess
            </p>
          </div>

          {/* Card */}
          <div className="card-elevated py-8 px-4 sm:px-8">
            
            <LoginForm />

            {/* Footer */}
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Don’t have an account?{' '}
                <Link 
                  to="/register"
                  className="font-semibold text-primary hover:underline underline-offset-4"
                >
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  </div>
);
};

export default LoginPage;
