export const triggerEmergency = async (data) => {
  return fetch("https://raksha-backend-2rnb.onrender.com", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
};