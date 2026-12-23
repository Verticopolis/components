import type { CookiePage } from "../consent/cookies";

/** A page whose cookie reads return `jar` and whose writes are logged. */
export function cookiePage(jar: string, hostname = "verticopolis.com"): CookiePage & { writes: string[] } {
  const writes: string[] = [];
  return {
    hostname,
    writes,
    get cookie() {
      return jar;
    },
    set cookie(value: string) {
      writes.push(value);
    },
  };
}

/** A page whose cookies throw on every read and write, as blocked ones do. */
export function blockedPage(): CookiePage {
  return {
    hostname: "verticopolis.com",
    get cookie(): string {
      throw new Error("SecurityError");
    },
    set cookie(_value: string) {
      throw new Error("SecurityError");
    },
  };
}
