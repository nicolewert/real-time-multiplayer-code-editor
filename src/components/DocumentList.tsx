"use client"

import React from 'react'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Id } from '../../convex/_generated/dataModel'

import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog'
import { TrashIcon } from 'lucide-react'

interface DocumentListProps {
  onSelectDocument?: (documentId: Id<'documents'>) => void
}

export function DocumentList({ onSelectDocument }: DocumentListProps) {
  // Fetch all documents with real-time updates
  const documents = useQuery(api.documents.getAllDocuments)
  
  // Delete document mutation
  const deleteDocument = useMutation(api.documents.deleteDocument)

  // Handle document deletion with confirmation
  const handleDeleteDocument = (documentId: Id<'documents'>) => {
    deleteDocument({ documentId })
  }

  // Render loading state
  if (!documents) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
        {[1, 2, 3, 4].map((_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  // Render empty state
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-4 bg-background/50">
        <p className="text-muted-foreground text-lg mb-4">
          No documents found. Start creating your first document!
        </p>
        <Button variant="outline">Create New Document</Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
      {documents.map((doc) => (
        <Card 
          key={doc._id} 
          className="hover:border-primary/50 transition-colors duration-200 cursor-pointer group"
          onClick={() => onSelectDocument?.(doc._id)}
        >
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-foreground group-hover:text-primary/80 transition-colors">
                {doc.title}
              </CardTitle>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-destructive hover:bg-destructive/10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Document?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete "{doc.title}" and all its associated data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => handleDeleteDocument(doc._id)}
                      className="bg-destructive text-destructive-foreground"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            <CardDescription>
              {doc.language ? `Language: ${doc.language}` : 'No language specified'}
            </CardDescription>
          </CardHeader>
          <CardFooter className="text-xs text-muted-foreground">
            Created: {new Date(doc.createdAt).toLocaleDateString()}
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}