import './globals.css';
import { Outfit } from 'next/font/google';
import { AppProvider } from '../context/AppContext';
import AuthGuard from '../components/AuthGuard';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const outfit = Outfit({ 
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-outfit'
});

export const metadata = {
  title: 'MahaPredict.AI - MHT-CET & JEE College Predictor',
  description: 'Predict your engineering college in Maharashtra based on MHT-CET and JEE percentiles, category, and gender.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} dark`}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-zinc-950 text-zinc-50 light:bg-slate-50 light:text-slate-900">
        <AppProvider>
          <AuthGuard>
            <Navbar />
            <div className="flex-grow">
              {children}
            </div>
            <Footer />
          </AuthGuard>
        </AppProvider>
      </body>
    </html>
  );
}
