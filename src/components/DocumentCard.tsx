"use client"

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, FileCode } from 'lucide-react';
import { formatDistance } from 'date-fns';

// Define the document type based on Convex schema
export interface Document {
  _id: string;
  title: string;
  content: string;
  language?: string;
  createdAt: number;
  updatedAt: number;
}

interface DocumentCardProps {
  document: Document;
  onDelete: (documentId: string) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({ 
  document, 
  onDelete 
}) => {
  const formattedUpdatedAt = formatDistance(
    new Date(document.updatedAt), 
    new Date(), 
    { addSuffix: true }
  );

  return (
    <Card className="bg-secondary/20 border-primary/20 hover:border-primary/50 transition-all duration-300 group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
          <FileCode className="mr-2 h-4 w-4 text-primary" />
          {document.language || 'Unknown'}
        </CardTitle>
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-destructive hover:text-destructive/80 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.preventDefault(); // Prevent link navigation
            onDelete(document._id);
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <Link href={`/document/${document._id}`} passHref>
        <CardContent className="cursor-pointer">
          <div className="text-2xl font-bold text-foreground hover:text-primary transition-colors">
            {document.title}
          </div>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          Last modified {formattedUpdatedAt}
        </CardFooter>
      </Link>
    </Card>
  );
};

export default DocumentCard;