import neo4j, { type Driver, type Node, type Relationship } from "neo4j-driver";

const globalForDriver = globalThis as unknown as { _cognoDriver?: Driver };

function createDriver(): Driver {
  const uri = process.env.COGNODB_URI;
  const username = process.env.COGNODB_USERNAME ?? "cognodb";
  const password = process.env.COGNODB_PASSWORD;

  if (!uri || !password) {
    throw new Error(
      "COGNODB_URI / COGNODB_PASSWORD are not set. Copy .env.example to .env.local and fill them in."
    );
  }

  return neo4j.driver(uri, neo4j.auth.basic(username, password), {
    maxConnectionPoolSize: 10,
    // our seed data never needs > 2^53 precision, plain JS numbers are fine
    disableLosslessIntegers: true,
  });
}

function getDriver(): Driver {
  if (!globalForDriver._cognoDriver) {
    globalForDriver._cognoDriver = createDriver();
  }
  return globalForDriver._cognoDriver;
}

export class DbUnavailableError extends Error {}

export async function runQuery<T = Record<string, unknown>>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = getDriver().session();
  try {
    const result = await session.run(cypher, params);
    return result.records.map((record) => record.toObject() as T);
  } catch (err) {
    // route handlers only need to catch one error type, regardless of
    // whether the driver failed on auth, timeout, or DNS
    throw new DbUnavailableError(err instanceof Error ? err.message : "database unavailable");
  } finally {
    await session.close();
  }
}

export async function isDbReachable(): Promise<boolean> {
  try {
    await getDriver().verifyConnectivity();
    return true;
  } catch {
    return false;
  }
}

// pulls the plain property bag off a returned Node/Relationship so query
// functions don't have to deal with driver wrapper objects
export function props<T>(entity: Node | Relationship | null | undefined): T | null {
  return entity ? (entity.properties as T) : null;
}

