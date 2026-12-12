// Обновить примеры после изменения П5.json: node src/modules/storage/generate.cjs
const fs = require('node:fs');
const spec = require('../П5.json');
const examples = {};
const forms = {};

for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    const response = Object.values(operation.responses)[0].content['application/json'].example;
    if (method === 'get') {
      examples[path] = response;
      continue;
    }
    const body = operation.requestBody.content['application/json'];
    const schema = spec.components.schemas[body.schema.$ref.split('/').pop()];
    const id = response.stock_operation?.batch_id ?? response.storage_check?.batch_id ??
      response.measurement?.location_id ?? response.batch_transfer.id;
    forms[path.split('/').pop()] = {
      id,
      path: path.replace(/\{\w+\}/, id),
      role: operation['x-roles'].join(', '),
      fields: body.example,
      required: schema.required,
      decisions: schema.properties.decision?.enum,
    };
  }
}

fs.writeFileSync(__dirname + '/examples.json', JSON.stringify({ examples, forms }, null, 2) + '\n');
