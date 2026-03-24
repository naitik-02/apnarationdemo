export const fetchFullLocation = async () => {
  if (!navigator.geolocation) {
    throw new Error("Geolocation not supported");
  }

  const coords = await new Promise((resolve, reject) => {
 navigator.geolocation.getCurrentPosition(
  (position) => {
    resolve({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    });
  },
  (error) => {
    console.log("ERROR:", error);
    reject(error);
  },
  {
    enableHighAccuracy: true,  
    timeout: 10000,          
    maximumAge: 0,
  }
);
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`,
  );

  const data = await response.json();
  return {
    latitude: coords.latitude,
    longitude: coords.longitude,
    city: data.address.city || data.address.town || "",
    district: data.address.state_district || "",
    state: data.address.state || "",
    pincode: data.address.postcode || "",
  };
};
