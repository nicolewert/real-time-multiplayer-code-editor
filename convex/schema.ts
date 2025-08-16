import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  tasks: defineTable({
    text: v.string(),
    isCompleted: v.boolean(),
    createdAt: v.number(),
  }).index('by_created_at', ['createdAt']),

  users: defineTable({
    name: v.string(),
    email: v.string(),
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_email', ['email']),

  notes: defineTable({
    title: v.string(),
    content: v.string(),
    userId: v.id('users'),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_user', ['userId'])
    .index('by_created_at', ['createdAt']),

  documents: defineTable({
    title: v.string(),
    content: v.string(),
    language: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_created_at', ['createdAt'])
    .index('by_updated_at', ['updatedAt']),

  collaborators: defineTable({
    documentId: v.id('documents'),
    userId: v.string(),
    name: v.string(),
    color: v.string(),
    cursorPosition: v.optional(v.number()),
    lastSeen: v.number(),
  }).index('by_document', ['documentId'])
    .index('by_user_document', ['userId', 'documentId'])
    .index('by_last_seen', ['lastSeen']),

  operations: defineTable({
    documentId: v.id('documents'),
    userId: v.string(),
    operation: v.any(),
    timestamp: v.number(),
  }).index('by_document', ['documentId'])
    .index('by_timestamp', ['timestamp'])
    .index('by_document_timestamp', ['documentId', 'timestamp']),
})