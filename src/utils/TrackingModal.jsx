"use client";
import { useEffect } from "react";

export default function TrackingModal({ open, onClose, children }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  if (!open) return null;
  
  return (
    <div 
      className="fixed inset-0 z-[999] bg-black/50 flex items-end sm:items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:w-[90%] sm:max-w-3xl h-[90vh] rounded-t-2xl sm:rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <p className="font-semibold">Live Order Tracking</p>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 font-semibold"
          >
            ✖ Close
          </button>
        </div>
        <div className="h-[calc(90vh-56px)] overflow-y-auto p-4">
          {children}
        </div>
      </div>
    </div>
  );
}