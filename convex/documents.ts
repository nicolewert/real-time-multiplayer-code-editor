import { v } from 'convex/values'
import { query, mutation } from './_generated/server'

export const getAllDocuments = query({
  args: {},
  handler: async (ctx) => {
    const documents = await ctx.db
      .query('documents')
      .withIndex('by_updated_at')
      .order('desc')
      .collect()
    
    return documents
  },
})

export const getDocument = query({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.documentId)
    return document
  },
})

export const getCollaborators = query({
  args: { documentId: v.id('documents') },
  handler: async (ctx, args) => {
    const collaborators = await ctx.db
      .query('collaborators')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .collect()
    
    return collaborators
  },
})

export const createDocument = mutation({
  args: {
    title: v.string(),
    language: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now()
    
    const documentId = await ctx.db.insert('documents', {
      title: args.title,
      content: '',
      language: args.language,
      createdAt: now,
      updatedAt: now,
    })
    
    return documentId
  },
})

export const updateDocument = mutation({
  args: {
    documentId: v.id('documents'),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now()
    
    await ctx.db.patch(args.documentId, {
      content: args.content,
      updatedAt: now,
    })
    
    return { success: true }
  },
})

export const joinDocument = mutation({
  args: {
    documentId: v.id('documents'),
    userId: v.string(),
    userName: v.string(),
  },
  handler: async (ctx, args) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8E8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ]
    
    const existingCollaborator = await ctx.db
      .query('collaborators')
      .withIndex('by_user_document', (q) => 
        q.eq('userId', args.userId).eq('documentId', args.documentId)
      )
      .first()
    
    if (existingCollaborator) {
      await ctx.db.patch(existingCollaborator._id, {
        name: args.userName,
        lastSeen: Date.now(),
      })
      return existingCollaborator._id
    }
    
    const existingCollaborators = await ctx.db
      .query('collaborators')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .collect()
    
    const usedColors = existingCollaborators.map(c => c.color)
    const availableColors = colors.filter(color => !usedColors.includes(color))
    const selectedColor = availableColors.length > 0 
      ? availableColors[0] 
      : colors[Math.floor(Math.random() * colors.length)]
    
    const collaboratorId = await ctx.db.insert('collaborators', {
      documentId: args.documentId,
      userId: args.userId,
      name: args.userName,
      color: selectedColor,
      lastSeen: Date.now(),
    })
    
    return collaboratorId
  },
})

export const updateCursor = mutation({
  args: {
    documentId: v.id('documents'),
    userId: v.string(),
    position: v.number(),
  },
  handler: async (ctx, args) => {
    const collaborator = await ctx.db
      .query('collaborators')
      .withIndex('by_user_document', (q) => 
        q.eq('userId', args.userId).eq('documentId', args.documentId)
      )
      .first()
    
    if (!collaborator) {
      throw new Error('Collaborator not found')
    }
    
    await ctx.db.patch(collaborator._id, {
      cursorPosition: args.position,
      lastSeen: Date.now(),
    })
    
    return { success: true }
  },
})

export const applyOperation = mutation({
  args: {
    documentId: v.id('documents'),
    userId: v.string(),
    operation: v.any(),
  },
  handler: async (ctx, args) => {
    const now = Date.now()
    
    await ctx.db.insert('operations', {
      documentId: args.documentId,
      userId: args.userId,
      operation: args.operation,
      timestamp: now,
    })
    
    return { success: true }
  },
})

export const leaveDocument = mutation({
  args: {
    documentId: v.id('documents'),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const collaborator = await ctx.db
      .query('collaborators')
      .withIndex('by_user_document', (q) => 
        q.eq('userId', args.userId).eq('documentId', args.documentId)
      )
      .first()
    
    if (collaborator) {
      await ctx.db.delete(collaborator._id)
    }
    
    return { success: true }
  },
})

export const deleteDocument = mutation({
  args: {
    documentId: v.id('documents'),
  },
  handler: async (ctx, args) => {
    // Delete associated collaborators
    const collaborators = await ctx.db
      .query('collaborators')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .collect()

    for (const collaborator of collaborators) {
      await ctx.db.delete(collaborator._id)
    }

    // Delete document operations
    const operations = await ctx.db
      .query('operations')
      .withIndex('by_document', (q) => q.eq('documentId', args.documentId))
      .collect()

    for (const operation of operations) {
      await ctx.db.delete(operation._id)
    }

    // Delete the document itself
    await ctx.db.delete(args.documentId)

    return { success: true }
  },
})