/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId('presentations');
  const owner = '@request.auth.id != "" && user_id = @request.auth.id';
  collection.listRule = owner;
  collection.viewRule = owner;
  collection.createRule = owner;
  collection.updateRule = owner + ' && @request.body.user_id:changed = false';
  collection.deleteRule = owner;
  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId('presentations');
  collection.listRule = collection.createRule = '@request.auth.id != ""';
  collection.viewRule = collection.updateRule = collection.deleteRule = '@request.auth.id = user_id';
  return app.save(collection);
});
