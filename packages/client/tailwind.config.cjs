/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "primary-green-active": "#96C2B0",
      },
      boxShadow: {
        "toggle-active":
          "inset 5px 5px 5px #7b9f90, inset -5px -5px 5px #b1e5d0",
        "toggle-inactive":
          "inset 5px 5px 5px #aeaeae, inset -5px -5px 5px #eeeeee",

        "progress-active":
          "inset 4px 4px 4px #7b9f90, inset -4px -4px 4px #b1e5d0",
        "progress-inactive":
          "inset 4px 4px 4px #7b818a, inset -4px -4px 4px #bdc5d4",
        "progress-base":
          "inset 4px 4px 4px #aeaeae, inset -4px -4px 4px #eeeeee",

        "radio-active":
          "inset 3px 3px 3px #77998b, inset -3px -3px 3px #b6ebd5",
        "radio-inactive":
          " inset 3px 3px 3px #7b818a, inset -3px -3px 3px #bdc5d4",
        "radio-base": "",
      },
    },
  },
  plugins: [],
};
