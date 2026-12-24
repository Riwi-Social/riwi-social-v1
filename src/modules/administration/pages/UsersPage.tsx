import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { ProvisionUsersModal } from '../components/ProvisionUsersModal';

export function UsersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-fg">Usuarios y Carga CSV</h1>
          <p className="mt-2 text-sm text-fg-secondary">
            Aprovisionamiento masivo CSV (~200 coders) y registro individual.
          </p>
        </div>
        <Button
          className="w-full shrink-0 cursor-pointer sm:w-auto"
          leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setIsModalOpen(true)}
        >
          Aprovisionar usuarios
        </Button>
      </Card>

      <ProvisionUsersModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
