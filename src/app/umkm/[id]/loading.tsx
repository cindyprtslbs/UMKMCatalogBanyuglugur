import CatalogHeader from '@/components/CatalogHeader';

export default function LoadingUMKMDetail() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CatalogHeader />
      <main className="flex-1 max-w-screen-md mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <div className="h-5 w-40 bg-muted rounded skeleton-pulse mb-5" />
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="w-full aspect-video sm:aspect-[16/7] bg-muted skeleton-pulse" />
          <div className="px-5 py-5 sm:px-6 sm:py-6 space-y-4">
            <div className="h-5 w-24 bg-muted rounded-full skeleton-pulse" />
            <div className="h-7 w-3/4 bg-muted rounded skeleton-pulse" />
            <div className="h-16 w-full bg-muted rounded-xl skeleton-pulse" />
            <div className="h-4 w-full bg-muted rounded skeleton-pulse" />
            <div className="h-4 w-5/6 bg-muted rounded skeleton-pulse" />
          </div>
          <div className="px-5 py-4 sm:px-6 border-t border-border">
            <div className="h-12 w-full bg-muted rounded-xl skeleton-pulse" />
          </div>
        </div>
      </main>
    </div>
  );
}
