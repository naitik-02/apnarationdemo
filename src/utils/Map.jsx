"use client";
import { useState } from "react";
import LiveTrackingMap from "@/components/LiveTrackingMap";
import TrackingModal from "@/components/TrackingModal";

export default function YourPage() {
  const [isOpen, setIsOpen] = useState(false);
  
  
  const customerLocation = [25.5941, 85.1376]; 
  const riderLocation = [25.6093, 85.1235];

  return (
    <div>
      <button onClick={() => setIsOpen(true)}>
        Track Order
      </button>

      <TrackingModal open={isOpen} onClose={() => setIsOpen(false)}>
        <LiveTrackingMap 
          customer={customerLocation} 
          rider={riderLocation} 
        />
      </TrackingModal>
    </div>
  );
}