import { readFileSync } from 'node:fs'

// El bloque SQL es fijo y se comparte con la demostración local.
const sql = readFileSync(new URL('../db/seeds/demo.sql', import.meta.url), 'utf8')
const ids = Array.from({ length: 10 }, (_, i) => 'SCBDEMO' + String(i + 1).padStart(2, '0'))

export async function seedDemo(db, { staff = [], staffOnly = false } = {}) {
  return db.$transaction(async tx => {
    await tx.$executeRaw`SET LOCAL search_path = scb_demo, pg_catalog, pg_temp`
    await tx.$executeRaw`SET LOCAL scb.demo = 'prisma'`
    await tx.$executeRaw`SET LOCAL lock_timeout = '10s'`
    if (!staffOnly) await tx.$executeRawUnsafe(sql)
    const summary = {}
    if (staff.length) {
      const { count } = await tx.staff.createMany({ data: staff, skipDuplicates: true })
      const emails = staff.map(row => row.email.toLowerCase())
      const rows = await tx.$queryRaw`
        SELECT active FROM scb_demo.staff WHERE lower(email) = ANY(${emails}::text[])
      `
      if (rows.length !== emails.length) throw new Error('Faltan correos de prueba en Staff.')
      summary.nuevos = count
      summary.activosDePrueba = rows.filter(row => row.active).length
      summary.inactivos = rows.length - summary.activosDePrueba
    }
    if (staffOnly) return { ...summary, personas: await tx.staff.count() }
    const servicios = await tx.service.count({ where: { businessId: { in: ids } } })
    const catalogos = await tx.catalog.count()
    if (servicios !== 10 || catalogos < 55) throw new Error('La demostración está incompleta.')
    return {
      catalogos, servicios, ...summary,
      personas: await tx.staff.count(),
      asignaciones: await tx.teamAssignment.count(),
      ocupaciones: await tx.occupation.count(),
    }
  }, { timeout: 60000 })
}
