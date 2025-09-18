import PageHeader from '@/components/page-header';
import CozyMinisStudio from '@/components/cozy-minis-studio';

export default function Home() {
  return (
    <>
      <PageHeader />
      <main className="flex-1 container mx-auto py-8 px-4">
        <CozyMinisStudio />
      </main>
    </>
  );
}
