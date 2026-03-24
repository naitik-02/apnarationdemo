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
      (error) => reject(error),
    );
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`,
  );

if (!response.ok) throw new Error("Location fetch failed");

const data = await response.json();
if (!data.address) throw new Error("Address not found");
  return {
    latitude: coords.latitude,
    longitude: coords.longitude,
    city:
      data.address.city ||
      data.address.town ||
      data.address.village ||
      data.address.suburb ||
      data.address.city_district ||
      data.address.county ||
      "",
    district: data.address.state_district || "",
    state: data.address.state || "",
    pincode: data.address.postcode || "",
  };
};
