/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const owner = '@request.auth.id != "" && user_id = @request.auth.id';
  const images = new Collection({
    type: 'base',
    name: 'slide_images',
    listRule: owner,
    viewRule: owner,
    createRule: owner,
    updateRule: null,
    deleteRule: owner,
    fields: [
      {
        name: 'user_id', type: 'relation', collectionId: '_pb_users_auth_',
        required: true, maxSelect: 1, cascadeDelete: true,
      },
      {
        name: 'file', type: 'file', required: true, maxSelect: 1,
        maxSize: 5 * 1024 * 1024, protected: false,
        mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      },
    ],
  });
  return app.save(images);
}, (app) => app.delete(app.findCollectionByNameOrId('slide_images')));
