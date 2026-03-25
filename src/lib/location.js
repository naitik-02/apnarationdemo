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
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`,
  );

  const data = await response.json();

  const addr = data.address;

  if (!addr) throw new Error("Location lookup failed");

  return {
    latitude: coords.latitude,
    longitude: coords.longitude,
    city:
      addr.city ||
      addr.town ||
      addr.suburb ||
      addr.village ||
      addr.hamlet ||
      "",
    district:
      addr.state_district ||
      addr.county ||
      addr.city_district ||
      addr.district ||
      "",

    state: addr.state || addr.state_code || addr.region || addr.city || "",

    pincode: addr.postcode || "",
  };
};
