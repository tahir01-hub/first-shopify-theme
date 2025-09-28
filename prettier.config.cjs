module.exports = {
  plugins: ["@shopify/prettier-plugin-liquid"],
  singleQuote: false,
  tabWidth: 2,
  overrides: [
    {
      files: "*.liquid",
      options: {
        singleQuote: false
      }
    }
  ]
};
