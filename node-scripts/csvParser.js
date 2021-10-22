/* eslint-disable @typescript-eslint/no-var-requires */

// TODO: automatizar download do arquivo csv mais atual

const parse = require('csv-parse')
const fs = require('fs')
const transform = require('stream-transform')
const path = require('path')

const counties = require('../utils/counties.json')

async function run() {
  const writeStreams = new Map()

  counties.forEach(({ initials }) => {
    writeStreams.set(
      initials,
      fs.createWriteStream(
        path.join(__dirname, `../downloads/${initials}.json`)
      )
    )
  })

  const transformer = transform((record, callback) => {
    setTimeout(() => {
      callback(null, JSON.stringify(record) + '\n')
    })
  })

  transformer.on('error', (err) => console.error(err.message))

  const parser = fs
    .createReadStream(path.join(__dirname, `../downloads/caso_full.csv`))
    .pipe(parse({ columns: true }))
    .pipe(transformer)

  for await (const chunk of parser) {
    const state = JSON.parse(chunk).state
    writeStreams.get(state).write(chunk)
  }
}

run().catch(console.error)
