import MainLayout from '@/shared/components/layout/MainLayout/MainLayout';
import AdminUnpaidPanel from '../../components/AdminUnpaidPanel';

const UnresolvedBillsPage = () => {
    return (
        <MainLayout paddingClass="p-0 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto min-w-0">
                <AdminUnpaidPanel />
            </div>
        </MainLayout>
    );
};

UnresolvedBillsPage.displayName = 'UnresolvedBillsPage';

export default UnresolvedBillsPage;
