import { QueryProvider } from '@/app/providers/QueryProvider';
import { SocketProvider } from '@/app/providers/SocketProvider';
import { AppRouter } from '@/app/routes/AppRouter';
import { ToastBanner } from '@/components/ui/ToastBanner';

export function App() {
  return (
    <QueryProvider>
      <SocketProvider>
        <AppRouter />
        <ToastBanner />
      </SocketProvider>
    </QueryProvider>
  );
}

export default App;
