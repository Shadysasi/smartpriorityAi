/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { ink: "#172033", brand: "#6257E8", canvas: "#F6F7FB" }, boxShadow: { soft: "0 10px 35px rgba(22,34,64,.06)" } } },
  plugins: []
};
