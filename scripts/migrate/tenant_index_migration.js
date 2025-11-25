#!/usr/bin/env node
/*
Safe migration script to move global unique indexes (studentId, teacherId)
to tenant-scoped compound unique indexes (studentId + schoolId, teacherId + schoolId).

Usage:
  node scripts/migrate/tenant_index_migration.js --uri <MONGODB_URI> [--apply]

By default the script runs in dry-run mode and will report any duplicate (id, schoolId)
pairs that would block creating the compound unique index. Use `--apply` to perform
the index changes (after you manually inspect duplicates).
*/

const mongoose = require('mongoose');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');

const argv = yargs(hideBin(process.argv))
  .option('uri', { type: 'string', description: 'MongoDB URI', demandOption: false })
  .option('apply', { type: 'boolean', description: 'Apply changes', default: false })
  .help()
  .argv;

const MONGODB_URI = argv.uri || process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('Missing MongoDB URI. Pass --uri or set MONGODB_URI env var.');
  process.exit(1);
}

async function connect() {
  return mongoose.connect(MONGODB_URI, { dbName: undefined });
}

async function findDuplicates(collectionName, idField) {
  const coll = mongoose.connection.db.collection(collectionName);
  const pipeline = [
    { $group: { _id: { id: `$${idField}`, schoolId: '$schoolId' }, count: { $sum: 1 }, docs: { $push: '$_id' } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 100 },
  ];
  return coll.aggregate(pipeline).toArray();
}

async function migrateCollection(collectionName, idField, compoundIndexSpec) {
  const coll = mongoose.connection.db.collection(collectionName);
  console.log(`\nChecking collection: ${collectionName} (${idField})`);

  const indexes = await coll.indexes();
  console.log('Existing indexes:');
  indexes.forEach((ix) => console.log(' -', ix.name, ix.key, ix.unique ? 'unique' : ''));

  // Find duplicates that would prevent creating compound unique index
  const duplicates = await findDuplicates(collectionName, idField);
  if (duplicates.length > 0) {
    console.warn(`Found ${duplicates.length} duplicate (\`${idField}\`, schoolId) groups. Listing up to 100:`);
    duplicates.forEach((d) => console.warn(JSON.stringify(d)));
    console.warn('Resolve duplicates before running with --apply. Aborting.');
    return { ok: false, duplicatesCount: duplicates.length };
  }

  if (!argv.apply) {
    console.log('Dry-run: no changes applied. Re-run with --apply to perform index changes.');
    return { ok: true, dryRun: true };
  }

  // Identify old unique index on idField (global unique)
  const oldIndex = indexes.find((ix) => ix.unique && ix.key && ix.key[idField] === 1 && Object.keys(ix.key).length === 1);
  if (oldIndex) {
    console.log(`Dropping old unique index: ${oldIndex.name}`);
    await coll.dropIndex(oldIndex.name);
  } else {
    console.log('No single-field unique index found for', idField);
  }

  // Create compound unique index
  console.log('Creating compound unique index:', compoundIndexSpec);
  await coll.createIndex(compoundIndexSpec, { unique: true, background: true });

  console.log(`Migration for ${collectionName} completed.`);
  return { ok: true, applied: true };
}

async function main() {
  try {
    await connect();
    console.log('Connected to MongoDB. Dry-run mode:', !argv.apply);

    const results = [];
    results.push(await migrateCollection('students', 'studentId', { studentId: 1, schoolId: 1 }));
    results.push(await migrateCollection('teachers', 'teacherId', { teacherId: 1, schoolId: 1 }));

    console.log('\nSummary:');
    console.log(JSON.stringify(results, null, 2));
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    try { await mongoose.disconnect(); } catch (e) {}
    process.exit(2);
  }
}

main();
