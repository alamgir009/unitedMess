import { Outlet } from 'react-router-dom';
import Navbar from '@/shared/components/layout/Navbar/Navbar';
import Footer from '@/shared/components/layout/Footer/Footer';

/**
 * PublicLayout — wraps all public-facing pages.
 * Renders the opaque Navbar and Footer.
 */
const PublicLayout = () => {
    return (
        <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />

            <main className="flex-1 w-full pt-16">
                <Outlet />
            </main>

            <Footer />
        </div>
    );
};

PublicLayout.displayName = 'PublicLayout';
export default PublicLayout;
