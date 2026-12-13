import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { AppLayoutShell } from '@/components/shell/AppLayoutShell';

export const metadata: Metadata = {
  title: 'Mobile Store — المعرض التفاعلي لنظام نقاط البيع وإدارة الصيانة',
  description:
    'معرض هندسي تفاعلي مستقل لنظام Mobile Store POS/ERP — تجربة حية لكافة عمليات الكاشير، تتبع السيريال، مختبر الصيانة، والتحصيلات النقدية.',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        <StoreProvider>
          <AppLayoutShell>{children}</AppLayoutShell>
        </StoreProvider>
      </body>
    </html>
  );
}
