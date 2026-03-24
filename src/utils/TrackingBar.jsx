"use client";

export default function TrackingBar({ distanceKm, onOpen }) {
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50">
      <button
        onClick={onOpen}
        className="w-full bg-black text-white rounded-xl px-4 py-3 flex items-center justify-between shadow-lg"
      >
        <div className="text-left">
          <p className="font-semibold">🚚 Your order is on the way</p>
          <p className="text-sm opacity-80">
            Rider is {distanceKm?.toFixed(2)} km away • Tap to track
          </p>
        </div>

        <span className="text-xl">➡️</span>
      </button>
    </div>
  );
}
