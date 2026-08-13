import neo4j, { Neo4jError, isRetriableError, type Driver, type Node, type Relationship } from "neo4j-driver";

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

// distinguishes a real outage (connection refused, timed out, session expired)
// from our own mistake (bad Cypher, constraint violation) so the latter shows
// up as a 500 with the real error logged, not a misleading "database unavailable"
function isConnectivityFailure(err: unknown): boolean {
  if (err instanceof Neo4jError) return isRetriableError(err);
  // anything that isn't even a Neo4jError happened before the driver could
  // talk to the server at all (DNS, refused connection, etc.)
  return true;
}

export async function runQuery<T = Record<string, unknown>>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = getDriver().session();
  try {
    const result = await session.run(cypher, params);
    return result.records.map((record) => record.toObject() as T);
  } catch (err) {
    if (isConnectivityFailure(err)) {
      throw new DbUnavailableError(err instanceof Error ? err.message : "database unavailable");
    }
    throw err;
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

