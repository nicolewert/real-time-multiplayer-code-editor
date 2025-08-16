"use client"

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CreateDocumentModal } from './CreateDocumentModal'
import { PlusIcon } from 'lucide-react'

export function NewDocumentButton() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOpenModal = () => {
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  return (
    <>
      <Button 
        onClick={handleOpenModal}
        className="fixed bottom-6 right-6 z-50 
          bg-accent/90 hover:bg-accent 
          text-background 
          shadow-md hover:shadow-lg 
          transition-all duration-300 
          rounded-full 
          w-14 h-14 p-0 
          flex items-center justify-center 
          transform hover:scale-105 
          focus:outline-none focus:ring-2 focus:ring-accent/50"
        aria-label="Create New Document"
      >
        <PlusIcon className="w-8 h-8" />
      </Button>

      <CreateDocumentModal 
        open={isModalOpen} 
        onOpenChange={handleCloseModal} 
      />
    </>
  )
}