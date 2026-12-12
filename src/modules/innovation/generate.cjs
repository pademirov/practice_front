// node src/modules/innovation/generate.cjs
const fs = require('node:fs');
const spec = require('../П4.json');
const resolve = schema => schema.$ref ? spec.components.schemas[schema.$ref.split('/').pop()] : schema;
const forms = {};
for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (!operation.requestBody) continue;
    const body = resolve(operation.requestBody.content['application/json'].schema);
    const fields = {};
    for (const [name, definition] of Object.entries(body.properties)) {
      const field = resolve(definition);
      fields[name] = {
        type: field.format || field.type,
        required: body.required?.includes(name) || undefined,
        options: field.enum,
        maxLength: field.maxLength,
      };
    }
    forms[method + ' ' + path] = fields;
  }
}
fs.writeFileSync(__dirname + '/forms.json', JSON.stringify(forms, null, 2) + '\n');
