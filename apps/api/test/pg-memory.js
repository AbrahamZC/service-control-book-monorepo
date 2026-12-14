import { Duplex } from 'node:stream'
import { readFileSync, readdirSync } from 'node:fs'

// PostgreSQL en memoria intercambia los mismos mensajes binarios de pg sin abrir sockets.
export class PgMemoryStream extends Duplex {
  constructor(db) {
    super()
    this.db = db
  }
  setNoDelay() {}
  setKeepAlive() {}
  connect() { queueMicrotask(() => this.emit('connect')) }
  ref() {}
  unref() {}
  _read() {}
  _write(data, _, done) {
    this.db.runExclusive(() => this.db.execProtocolRawStream(data, {
      syncToFs: false,
      onRawData: bytes => {
        const reply = Buffer.from(bytes)
        setImmediate(() => this.push(reply))
      },
    })).then(() => done(), done)
  }
  _final(done) { this.push(null); done() }
}

export async function install(db, beforeMigration) {
  await db.exec('create schema scb_demo; set search_path = scb_demo;')
  const directory = new URL('../db/migrations/', import.meta.url)
  for (const name of readdirSync(directory, { withFileTypes: true }).filter(f => f.isDirectory()).map(f => f.name).sort()) {
    await beforeMigration?.(name)
    await db.exec(readFileSync(new URL(name + '/migration.sql', directory), 'utf8'))
  }
}
