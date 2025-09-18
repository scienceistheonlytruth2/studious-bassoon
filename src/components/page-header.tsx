import { Mouse } from 'lucide-react';

export default function PageHeader() {
  return (
    <header className="border-b border-border/50">
      <div className="container mx-auto px-4 py-4 flex items-center gap-2">
        <Mouse className="size-6 text-primary" />
        <h1 className="text-2xl font-bold font-headline text-primary">
          Cozy Minis
        </h1>
      </div>
    </header>
  );
}
