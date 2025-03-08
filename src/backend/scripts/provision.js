import { CreateBucketCommand, S3Client } from "@aws-sdk/client-s3";
import pg from "pg";

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
};

const appDatabase = new URL(required("DATABASE"));
const role = decodeURIComponent(appDatabase.username);

async function provisionDatabase() {
  const database = decodeURIComponent(appDatabase.pathname.slice(1));
  const client = new pg.Client({
    host: appDatabase.hostname,
    port: Number(appDatabase.port || 5432),
    user: required("PROVISIONER_USERNAME"),
    password: required("PROVISIONER_PASSWORD"),
    database: "postgres",
    connectionTimeoutMillis: 10_000,
  });
  await client.connect();
  try {
    await client.query("SET createrole_self_grant = 'set'");
    const roleExists = (await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [role])).rowCount > 0;
    if (!roleExists) {
      await client.query(
        `CREATE ROLE ${client.escapeIdentifier(role)} WITH LOGIN PASSWORD ${client.escapeLiteral(decodeURIComponent(appDatabase.password))}`
      );
    }
    const databaseExists = (await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [database])).rowCount > 0;
    if (!databaseExists) {
      await client.query(`CREATE DATABASE ${client.escapeIdentifier(database)} OWNER ${client.escapeIdentifier(role)}`);
    }
    const selfGranted = await client.query(
      `SELECT 1 FROM pg_auth_members m
       JOIN pg_roles r ON r.oid = m.roleid
       JOIN pg_roles u ON u.oid = m.member AND u.oid = m.grantor
       WHERE r.rolname = $1 AND u.rolname = current_user`,
      [role]
    );
    if (selfGranted.rowCount > 0) {
      await client.query(`REVOKE ${client.escapeIdentifier(role)} FROM CURRENT_USER GRANTED BY CURRENT_USER`);
    }
    console.log(`Role ${role} ${roleExists ? "present" : "created"}, database ${database} ${databaseExists ? "present" : "created"}`);
  } finally {
    await client.end();
  }

  const app = new pg.Client({ connectionString: appDatabase.href, connectionTimeoutMillis: 10_000 });
  await app.connect();
  try {
    await app.query("SELECT 1");
  } finally {
    await app.end();
  }
  console.log(`Role ${role} can connect to ${database}`);
}

async function provisionBucket() {
  const bucket = required("S3_BUCKET");
  const s3 = new S3Client({
    endpoint: required("S3_ENDPOINT"),
    region: required("S3_REGION"),
    credentials: { accessKeyId: required("S3_ACCESS_KEY"), secretAccessKey: required("S3_SECRET_KEY") },
    forcePathStyle: true,
  });
  try {
    await s3.send(new CreateBucketCommand({ Bucket: bucket }));
    console.log(`Bucket ${bucket} created`);
  } catch (error) {
    if (error.name !== "BucketAlreadyOwnedByYou") throw error;
    console.log(`Bucket ${bucket} present`);
  }
}

async function main() {
  await provisionDatabase();
  await provisionBucket();
}

main().catch((err) => {
  console.error("Provisioning failed:", err);
  process.exit(1);
});
