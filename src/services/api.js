export const triggerEmergency = async (data) => {
  return fetch("http://localhost:5000/emergency", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
};