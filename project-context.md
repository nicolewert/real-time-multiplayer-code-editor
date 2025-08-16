Hackathon Project Context: Real-time Collaborative Code Editor
Project Overview
Build a real-time collaborative code editor where multiple users can simultaneously edit code with instant synchronization, display active collaborator cursors, and persist changes across sessions. The MVP focuses on core collaboration functionality using operational transforms for conflict resolution and real-time presence indicators.

Tech Stack
Framework: Next.js 15 with App Router
Database: Convex (real-time, TypeScript-native)
Styling: Tailwind CSS v3
Components: shadcn/ui (New York style)
Package Manager: pnpm
Build Tool: Turbopack for fast development
Language: TypeScript
Editor: Monaco Editor (@monaco-editor/react)
MCP Servers: Convex (local) + Puppeteer (local) + Vercel (hosted) for Claude Code
Database Schema
documents
typescript
{
  _id: Id<"documents">,
  title: string,
  content: string,
  language?: string, // "javascript", "typescript", "python", "html", "css"
  createdAt: number,
  updatedAt: number,
}
collaborators
typescript
{
  _id: Id<"collaborators">,
  documentId: Id<"documents">,
  userId: string, // UUID session identifier
  name: string, // Display name
  color: string, // Hex color for cursor/presence
  cursorPosition?: number, // Absolute character position in document
  lastSeen: number, // Timestamp for cleanup
}
operations
typescript
{
  _id: Id<"operations">,
  documentId: Id<"documents">,
  userId: string,
  operation: {
    type: "insert" | "delete",
    position: number, // Absolute character position
    content?: string, // Content for insert operations
  },
  timestamp: number, // For operational transform ordering
}
API Contract
Queries
typescript
// Get document with content and metadata
getDocument(documentId: Id<"documents">) => Document | null

// Get all documents for listing page
getAllDocuments() => Document[]

// Get active collaborators for a document
getCollaborators(documentId: Id<"documents">) => Collaborator[]

// Get recent operations for operational transform
getOperations(documentId: Id<"documents">, since?: number) => Operation[]
Mutations
typescript
// Create new document
createDocument(args: {title: string, language?: string}) => Id<"documents">

// Update document content (full replace)
updateDocument(args: {documentId: Id<"documents">, content: string}) => void

// Apply single operation for real-time sync
applyOperation(args: {
  documentId: Id<"documents">, 
  operation: Operation,
  userId: string
}) => void

// Join document as collaborator
joinDocument(args: {
  documentId: Id<"documents">,
  userId: string,
  userName: string
}) => void

// Update cursor position
updateCursor(args: {
  documentId: Id<"documents">,
  userId: string,
  position: number
}) => void

// Leave document (cleanup)
leaveDocument(args: {
  documentId: Id<"documents">,
  userId: string
}) => void

// Cleanup stale collaborators
cleanupStaleCollaborators(documentId: Id<"documents">) => void
Component Architecture
Page Components
HomePage (app/page.tsx): Document list and creation interface
DocumentPage (app/document/[id]/page.tsx): Collaborative editor interface
Feature Components
typescript
// Document management
DocumentList: React.FC<{documents: Document[]}> // Grid of document cards
DocumentCard: React.FC<{document: Document}> // Individual document item
CreateDocumentModal: React.FC<{onCreate: (title: string, language?: string) => void}>
NewDocumentButton: React.FC<{onClick: () => void}> // Trigger modal

// Editor core
CodeEditor: React.FC<{
  documentId: string,
  initialContent: string,
  language?: string,
  onContentChange: (content: string) => void,
  onCursorChange: (position: number) => void
}>
EditorContainer: React.FC<{children: ReactNode}> // Wrapper with dimensions
DocumentHeader: React.FC<{title: string, language?: string, saveStatus: string}>

// Collaboration features
CollaboratorCursors: React.FC<{collaborators: Collaborator[], editorRef: MonacoEditor}>
ActiveUsersList: React.FC<{collaborators: Collaborator[]}>
UserCursor: React.FC<{collaborator: Collaborator, position: {x: number, y: number}}>
PresenceManager: React.FC<{documentId: string, userId: string, userName: string}>

// Shared UI
LoadingSpinner: React.FC<{}>
ErrorBoundary: React.FC<{children: ReactNode}>
Utility Functions
typescript
// Operational transform helpers
transformOperation(op: Operation, against: Operation[]): Operation
applyOperationToContent(content: string, operation: Operation): string

// Position mapping
monacoPositionToAbsolute(content: string, line: number, column: number): number
absolutePositionToMonaco(content: string, position: number): {line: number, column: number}

// User management
generateUserId(): string
generateUserColor(userId: string): string
generateUserName(): string
Routing Structure
Pages
/ - Home page with document list and creation
Shows all documents in grid/list format
Create new document modal/form
Navigate to /document/[id] on document click
/document/[id] - Collaborative editor
Full-height Monaco editor
Real-time collaborative features
Document header with title and collaborators
Error handling for missing documents
Navigation Flow
User lands on / (document list)
Click "New Document" → Create modal → Navigate to /document/[new-id]
Click existing document → Navigate to /document/[id]
Browser back from editor → Return to /
Integration Points
Convex Real-time Integration
Document Content: useQuery(api.documents.getDocument) with real-time updates
Collaborator Presence: useQuery(api.collaborators.getCollaborators) for live user list
Operations Stream: useQuery(api.operations.getOperations) for operational transform
Mutations: All document/cursor updates via useMutation()
Monaco Editor Integration
Content Sync: Monaco onChange → debounced Convex mutation
Cursor Tracking: Monaco onCursorPositionChanged → real-time position updates
Operation Application: Convex updates → Monaco setValue() or applyEdits()
Position Mapping: Convert Monaco line/column ↔ absolute character positions
Browser Integration
Session Management: Generate userId/userName in localStorage
Cleanup: beforeunload event → leaveDocument mutation
Reconnection: Handle Convex connection drops gracefully
Operational Transform Flow
User types → Monaco onChange → Create operation object
Apply operation locally (optimistic update)
Send operation to Convex → Store in operations table
Other clients receive operation → Transform against local changes → Apply to Monaco
Conflict resolution via timestamp ordering
State Management Patterns
Document State: Convex queries provide single source of truth
Local State: Monaco editor content, cursor positions, UI state
Optimistic Updates: Apply changes locally before server confirmation
Error Handling: Retry failed operations, show connection status
This context document serves as the complete specification for all agents working on the collaborative code editor hackathon project.