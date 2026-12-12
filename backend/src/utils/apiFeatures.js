export const buildQuery = (query, searchFields = []) => {
  const filter = {};
  for (const [k, v] of Object.entries(query)) {
    if (['page', 'limit', 'sort', 'search', 'fields'].includes(k) || v === '') continue;
    filter[k] = v;
  }
  if (query.search && searchFields.length) {
    filter.$or = searchFields.map(f => ({ [f]: { $regex: query.search, $options: 'i' } }));
  }
  return filter;
};

export const paginate = async (model, filter, query, populate, select) => {
  const page = Math.max(parseInt(query.page || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt(query.limit || '10', 10), 1), 100);
  const skip = (page - 1) * limit;
  const sort = query.sort || '-createdAt';
  let q = model.find(filter).sort(sort).skip(skip).limit(limit);
  if (select) q = q.select(select);
  if (populate) q = q.populate(populate);
  const [items, total] = await Promise.all([q, model.countDocuments(filter)]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } };
};
