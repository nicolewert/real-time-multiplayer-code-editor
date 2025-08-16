import { DocumentList } from "@/components/DocumentList"
import { NewDocumentButton } from "@/components/NewDocumentButton"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight">
                Code Editor
              </h1>
              <p className="text-sm text-muted-foreground">
                Real-time collaborative code editing
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">Your Documents</h2>
              <p className="text-sm text-muted-foreground">
                Create and manage your code documents
              </p>
            </div>
          </div>
          
          <DocumentList />
        </div>
      </main>

      {/* Floating Action Button */}
      <NewDocumentButton />
    </div>
  )
}
