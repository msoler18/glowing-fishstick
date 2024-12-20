const loadCategoryIcon = (categorySlug) => {
  const context = require.context('../assets/icons', false, /\.(png|jpe?g|svg)$/);
  const image = context.keys().find(filename => filename.includes(`${categorySlug.toLowerCase()}_tag`));

  return image ? context(image).default : null;
};

export default loadCategoryIcon;
