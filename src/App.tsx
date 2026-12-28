import { QueryProvider } from '@/app/providers/QueryProvider';
import { SocketProvider } from '@/app/providers/SocketProvider';
import { SocketSubscriptions } from '@/app/providers/SocketSubscriptions';
import { AppRouter } from '@/app/routes/AppRouter';
import { ToastBanner } from '@/components/ui/ToastBanner';

export function App() {
  return (
    <QueryProvider>
      <SocketProvider>
        <SocketSubscriptions />
        <AppRouter />
        <ToastBanner />
      </SocketProvider>
    </QueryProvider>
  );
}

export default App;
