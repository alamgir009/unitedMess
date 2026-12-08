import { useState } from 'react';
import Sidebar from '../Sidebar/Sidebar';
import Header from '../Header/Header';
import SkipNav from '../SkipNav/SkipNav';
import { cn } from '@/core/utils/helpers/string.helper';

const MainLayout = ({ children, paddingClass = "p-4 sm:p-6 lg:p-8" }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="relative h-full bg-[var(--sidebar-bg)]">
            <SkipNav />
            <div className="flex h-[100dvh] overflow-hidden bg-[var(--sidebar-bg)]">
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                <div className="flex flex-1 flex-col overflow-hidden bg-[var(--sidebar-bg)]">
                    <Header onMenuClick={() => setSidebarOpen(true)} />

                    <main
                        id="main-content"
                        className={cn(
                            "flex-1 overflow-y-auto bg-background overscroll-contain",
                            "border-t border-[color:var(--shell-content-border)] lg:border-l rounded-none",
                            paddingClass
                        )}
                        tabIndex={-1}
                    >
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
};

MainLayout.displayName = 'MainLayout';
export default MainLayout;
