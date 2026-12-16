function stripDangerousKeys(value) {
  if (Array.isArray(value)) {
    for (const item of value) stripDangerousKeys(item);
    return;
  }

  if (!value || typeof value !== 'object') return;

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete value[key];
    } else {
      stripDangerousKeys(value[key]);
    }
  }
}

export function sanitize(req, _res, next) {
  stripDangerousKeys(req.body);
  const query = req.query;
  stripDangerousKeys(query);
  stripDangerousKeys(req.params);
  req.sanitizedQuery = query;
  next();
}
