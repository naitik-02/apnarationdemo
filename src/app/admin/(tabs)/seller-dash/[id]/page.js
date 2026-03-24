import SellerDashboardPage from '@/components/(admin)/(pages)/SellerDashboardPage';

export default function Page({ params }) {
  return <SellerDashboardPage sellerId={params.id} />;
}