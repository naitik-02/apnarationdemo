import { ChevronDown, MapPin } from "lucide-react";
import React from "react";

const LocationSelector = ({ userLocation, toggleLocationPopup }) => {
  const hasLocation = !!userLocation?.state;

  const primaryText =
    userLocation?.district || userLocation?.city || "Set Location";
  const secondaryText = hasLocation
    ? `${userLocation.state}${userLocation.pincode ? " · " + userLocation.pincode : ""}`
    : "Fetch location";

  return (
    <>
      <div className="flex md:hidden cursor-pointer items-center flex-1 min-w-0 justify-center px-1">
        <button
          onClick={toggleLocationPopup}
          className="flex items-center gap-1 px-2 py-1.5 rounded-sm  bg-gray-100 hover:bg-gray-200 transition group max-w-full"
        >
          <div className="flex flex-col justify-center text-left min-w-0">
            <span className="text-xs font-bold text-gray-800 truncate">
              {primaryText} 
            </span>
            <span className="text-[9px] sm:text-[10px] text-gray-500 truncate">
              {secondaryText} 
            </span>
          </div>

          <ChevronDown className="h-3 w-3 text-gray-500 group-hover:text-gray-700 flex-shrink-0" />
        </button>
      </div>

      <div className="hidden md:flex cursor-pointer  items-center flex-shrink-0">
        <button
          onClick={toggleLocationPopup}
          className="flex items-center gap-2 px-3 py-2  bg-gray-100 hover:bg-gray-200 
                text-gray-800  text-xs md:text-sm font-bold
                rounded-sm 
                transition  group"
        >
          <div className="flex flex-col justify-center text-left">
            <span className="text-xs font-bold text-gray-800 truncate">
              {primaryText}
            </span>
            <span className="text-[9px] sm:text-[10px] text-gray-500 truncate">
              {secondaryText}
            </span>
          </div>

          <ChevronDown className="h-4 w-4 text-gray-500 group-hover:text-gray-700 flex-shrink-0" />
        </button>
      </div>
    </>
  );
};

export default LocationSelector;
