import type { Cylinder } from '../types'

const BASE = 'https://sheets.googleapis.com/v4/spreadsheets'
const SHEET_NAME = 'Sheet1'

export class SheetsApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'SheetsApiError'
    this.status = status
  }
}

async function request(
  spreadsheetId: string,
  token: string,
  path: string,
  init?: RequestInit
) {
  const res = await fetch(`${BASE}/${spreadsheetId}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })
  if (!res.ok) {
    const body = await res.text()
    throw new SheetsApiError(`Sheets API error (${res.status}): ${body}`, res.status)
  }
  if (res.status === 204) return null
  return res.json()
}

function rowToCylinder(row: unknown[]): Cylinder {
  return {
    id: String(row[0] ?? ''),
    brand: String(row[1] ?? ''),
    company: String(row[2] ?? ''),
    height: Number(row[3] ?? 0),
    circumference: Number(row[4] ?? 0),
    pieces: Number(row[5] ?? 0),
    warehouse: String(row[6] ?? ''),
    created_at: String(row[7] ?? ''),
  }
}

function cylinderToRow(cylinder: Cylinder): (string | number)[] {
  return [
    cylinder.id,
    cylinder.brand,
    cylinder.company,
    cylinder.height,
    cylinder.circumference,
    cylinder.pieces,
    cylinder.warehouse,
    cylinder.created_at,
  ]
}

/** Fetch all cylinder rows (everything below the header row). */
export async function fetchAll(spreadsheetId: string, token: string): Promise<Cylinder[]> {
  const data = await request(spreadsheetId, token, `/values/${SHEET_NAME}!A2:H`)
  return ((data?.values ?? []) as unknown[][]).map(rowToCylinder)
}

/** Append a new cylinder as a new row at the end of the sheet. */
export async function appendRow(
  spreadsheetId: string,
  token: string,
  cylinder: Cylinder
): Promise<void> {
  await request(
    spreadsheetId,
    token,
    `/values/${SHEET_NAME}!A:H:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      body: JSON.stringify({ values: [cylinderToRow(cylinder)] }),
    }
  )
}

/** Find the 1-based sheet row number (header is row 1) for a cylinder id, or null if absent. */
async function findRowNumber(
  spreadsheetId: string,
  token: string,
  id: string
): Promise<number | null> {
  const data = await request(spreadsheetId, token, `/values/${SHEET_NAME}!A2:A`)
  const ids = (data?.values ?? []) as unknown[][]
  const index = ids.findIndex((row) => String(row[0]) === id)
  return index === -1 ? null : index + 2
}

/** Overwrite a cylinder's row in place, found by id. */
export async function updateRow(
  spreadsheetId: string,
  token: string,
  cylinder: Cylinder
): Promise<void> {
  const rowNumber = await findRowNumber(spreadsheetId, token, cylinder.id)
  if (rowNumber === null) {
    throw new Error(`Cylinder with id ${cylinder.id} not found`)
  }
  await request(
    spreadsheetId,
    token,
    `/values/${SHEET_NAME}!A${rowNumber}:H${rowNumber}?valueInputOption=RAW`,
    {
      method: 'PUT',
      body: JSON.stringify({ values: [cylinderToRow(cylinder)] }),
    }
  )
}

/** Delete a cylinder's row, found by id. */
export async function deleteRow(
  spreadsheetId: string,
  token: string,
  sheetId: number,
  id: string
): Promise<void> {
  const rowNumber = await findRowNumber(spreadsheetId, token, id)
  if (rowNumber === null) {
    throw new Error(`Cylinder with id ${id} not found`)
  }
  // batchUpdate row indexes are 0-based; rowNumber is the 1-based sheet row.
  const startIndex = rowNumber - 1
  await request(spreadsheetId, token, ':batchUpdate', {
    method: 'POST',
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: { sheetId, dimension: 'ROWS', startIndex, endIndex: startIndex + 1 },
          },
        },
      ],
    }),
  })
}

/** Look up the numeric sheetId of the first sheet (needed for delete requests). */
export async function getSheetId(spreadsheetId: string, token: string): Promise<number> {
  const data = await request(spreadsheetId, token, '?fields=sheets.properties')
  return data.sheets[0].properties.sheetId
}
