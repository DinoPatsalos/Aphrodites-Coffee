// Product rules, shared by the admin page and the site build.
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const IMAGE = /^\/images\/[a-z0-9/_-]+\.(jpg|jpeg|png|webp)$/i;

export function productErrors(p) {
  const errors = [];
  const text = (v, max) => typeof v === 'string' && v.trim() !== '' && v.length <= max;
  if (!text(p.id, 50)) errors.push('Product code is missing.');
  if (!SLUG.test(p.slug ?? '')) errors.push('Web address can only use lowercase letters, numbers and single dashes.');
  if (!text(p.title, 150)) errors.push('Enter a title of up to 150 characters.');
  if (!text(p.description, 5000)) errors.push('Enter a description of up to 5000 characters.');
  if (typeof p.price_zar !== 'number' || !(p.price_zar > 0)) errors.push('Enter a price above R0.');
  if (!IMAGE.test(p.image_url ?? '')) errors.push('Add a photo.');
  if (!text(p.category, 60)) errors.push('Enter a category.');
  if (typeof p.in_stock !== 'boolean') errors.push('Stock status must be on or off.');
  if (p.colour && !/^#[0-9a-f]{6}$/i.test(p.colour)) errors.push('Colour must look like #2f5a2c.');
  if (p.notes && !(Array.isArray(p.notes) && p.notes.every((n) => text(n, 40)))) errors.push('Each tasting note can be up to 40 characters.');
  return errors;
}

export function catalogueErrors(products) {
  const errors = products.flatMap((p) => productErrors(p).map((e) => `${p.title || p.id || 'Product'}: ${e}`));
  for (const key of ['id', 'slug']) {
    const seen = new Set();
    for (const p of products) {
      if (seen.has(p[key])) errors.push(`${p.title}: another product already uses the ${key === 'id' ? 'code' : 'web address'} "${p[key]}".`);
      seen.add(p[key]);
    }
  }
  return errors;
}
