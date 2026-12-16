export function createResourceController(service) {
  return {
    list: async (req, res) => {
      const result = await service.list(req.user._id, req.validated.query);
      res.json({ data: result.items, meta: result.meta });
    },
    get: async (req, res) => {
      const data = await service.get(req.user._id, req.validated.params.id);
      res.json({ data });
    },
    create: async (req, res) => {
      const data = await service.create(req.user._id, req.validated.body);
      res.status(201).json({ data });
    },
    update: async (req, res) => {
      const data = await service.update(req.user._id, req.validated.params.id, req.validated.body);
      res.json({ data });
    },
    remove: async (req, res) => {
      await service.remove(req.user._id, req.validated.params.id);
      res.status(204).end();
    }
  };
}
