export function ownedDocumentOptions() {
  return {
    timestamps: true,
    strict: 'throw',
    toJSON: {
      transform(_document, result) {
        result.id = result._id.toString();
        delete result._id;
        delete result.__v;
        delete result.userId;
        return result;
      }
    }
  };
}

export function toPlainDocument(document) {
  if (!document) return null;
  const result = document.toObject({ depopulate: true });
  result.id = result._id.toString();
  delete result._id;
  delete result.__v;
  delete result.userId;
  return result;
}

export function dateOnly(value) {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  return value.toISOString().slice(0, 10);
}
