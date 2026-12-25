import { useState } from 'react';
import { FileUp, Plus } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { BulkUploadPanel } from '../components/BulkUploadPanel';
import { CreateUserForm } from '../components/CreateUserForm';
import { ProvisionDialog } from '../components/ProvisionDialog';
import { UserLifecycleList } from '../components/UserLifecycleList';

type ProvisionModal = 'bulk' | 'individual';

export function UsersPage() {
  const [openModal, setOpenModal] = useState<ProvisionModal | null>(null);
  const close = () => setOpenModal(null);

  return (
    <>
      <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-fg">Usuarios y Carga CSV</h1>
          <p className="mt-2 text-sm text-fg-secondary">
            Aprovisionamiento masivo CSV (~200 coders) y registro individual.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            className="cursor-pointer text-riwi-primary!"
            leftIcon={<FileUp className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setOpenModal('bulk')}
          >
            Importar CSV
          </Button>
          <Button
            className="cursor-pointer"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setOpenModal('individual')}
          >
            Registrar usuario
          </Button>
        </div>
      </Card>

      <UserLifecycleList />

      <ProvisionDialog
        isOpen={openModal === 'bulk'}
        onClose={close}
        title="Importar usuarios por CSV"
        description="Carga, valida y confirma registros masivos"
        widthClassName="max-w-[950px]"
      >
        <BulkUploadPanel />
      </ProvisionDialog>

      <ProvisionDialog
        isOpen={openModal === 'individual'}
        onClose={close}
        title="Registrar usuario"
        widthClassName="max-w-2xl"
      >
        <CreateUserForm />
      </ProvisionDialog>
    </>
  );
}
