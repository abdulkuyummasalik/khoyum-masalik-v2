"use client";
import { X } from "lucide-react";
import CardGlare from "@/admin/components/CardGlare";

export function AdminModal({ isOpen, onClose, title, children, maxWidth = "max-w-2xl" }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-sm">
      <div 
        className="fixed inset-0"
        onClick={onClose}
      />
      
      <div className={`relative w-full ${maxWidth} my-auto`}>
        <CardGlare roundedClass="rounded-2xl" className="w-full h-full border border-foreground/10 bg-background/95 backdrop-blur-2xl shadow-2xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-foreground/10">
            <h3 className="font-heading font-semibold text-lg">{title}</h3>
            <button
              onClick={onClose}
              className="p-2 -mr-2 rounded-lg text-foreground/50 hover:bg-foreground/5 hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-4 sm:p-6">
            {children}
          </div>
        </CardGlare>
      </div>
    </div>
  );
}
