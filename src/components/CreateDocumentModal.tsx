"use client"

import React from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useRouter } from 'next/navigation'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { toast } from '@/hooks/use-toast'

// Language options matching the Convex mutation
const LANGUAGE_OPTIONS = [
  'js', 'ts', 'python', 'html', 'css', 
  'java', 'go', 'rust', 'php', 'ruby'
] as const

// Zod schema for form validation
const createDocumentSchema = z.object({
  title: z.string()
    .min(1, { message: 'Title is required' })
    .max(100, { message: 'Title must be 100 characters or less' }),
  language: z.enum(LANGUAGE_OPTIONS).optional()
})

// TypeScript type for form values
type CreateDocumentFormValues = z.infer<typeof createDocumentSchema>

interface CreateDocumentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateDocumentModal({ 
  open, 
  onOpenChange 
}: CreateDocumentModalProps) {
  const router = useRouter()
  const createDocument = useMutation(api.documents.createDocument)

  // Initialize form with react-hook-form and zod validation
  const form = useForm<CreateDocumentFormValues>({
    resolver: zodResolver(createDocumentSchema),
    defaultValues: {
      title: '',
      language: undefined
    }
  })

  // Form submission handler
  const onSubmit = async (values: CreateDocumentFormValues) => {
    try {
      const documentId = await createDocument({
        title: values.title,
        language: values.language
      })

      // Reset form and close modal
      form.reset()
      onOpenChange(false)

      // Navigate to the new document's editor page
      router.push(`/document/${documentId}`)

      toast({
        title: 'Document Created',
        description: `"${values.title}" has been created successfully.`,
        variant: 'default'
      })
    } catch (error) {
      toast({
        title: 'Error Creating Document',
        description: 'An error occurred while creating the document.',
        variant: 'destructive'
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-secondary text-primary-foreground border-muted/20">
        <DialogHeader>
          <DialogTitle className="text-primary">Create New Document</DialogTitle>
          <DialogDescription className="text-muted">
            Set up a new collaborative document to start coding together.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary-foreground">Document Title</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter document title" 
                      {...field}
                      className="bg-background text-primary-foreground border-muted/30 focus:border-accent"
                    />
                  </FormControl>
                  <FormDescription className="text-muted/80">
                    A descriptive title for your document
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary-foreground">Language</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="bg-background text-primary-foreground border-muted/30 focus:border-accent">
                        <SelectValue placeholder="Select a language" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-secondary text-primary-foreground border-muted/20">
                      {LANGUAGE_OPTIONS.map((lang) => (
                        <SelectItem 
                          key={lang} 
                          value={lang}
                          className="hover:bg-muted/20 focus:bg-muted/30"
                        >
                          {lang}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-muted/80">
                    Optional: Choose the primary programming language
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => onOpenChange(false)}
                className="text-muted hover:bg-muted/20"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={form.formState.isSubmitting}
                className="bg-accent text-background hover:bg-accent/80"
              >
                {form.formState.isSubmitting ? 'Creating...' : 'Create Document'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}