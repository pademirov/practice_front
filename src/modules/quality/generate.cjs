// Извлекаем только предметные данные. Примеры авторизации в сборку не входят.
const fs = require('node:fs');
const spec = require('../П3.json');
const { sample_create, release_check_response, work_admission_create, sanitation_check_patch } = spec.examples;
const endpoints = Object.values(spec.endpoints).flat().map(({ method, path }) => method + ' ' + path);
const contract = {
  enums: spec.conventions.enums,
  limit: spec.performance.pagination.default_limit,
  endpoints: [...new Set(endpoints)],
  sample: sample_create,
  check: release_check_response.data,
  admission: work_admission_create,
  sanitation: sanitation_check_patch,
};
fs.writeFileSync(__dirname + '/contract.json', JSON.stringify(contract, null, 2) + '\n');
